import json
from datetime import datetime, timedelta, timezone


STAGE_WEIGHTS = {
    "New": 10,
    "Lead": 20,
    "Contacted": 35,
    "Qualified": 50,
    "Proposal": 65,
    "Negotiation": 80,
    "Won": 100,
    "Lost": 0,
}

PRIORITY_WEIGHTS = {"High": 15, "Medium": 8, "Low": 3}

NEXT_ACTION_MAP = {
    "New": ("Send introductory email and schedule discovery call", "Send intro email"),
    "Lead": ("Book a qualification meeting to assess fit", "Book meeting"),
    "Contacted": ("Send a tailored proposal based on their needs", "Send proposal"),
    "Qualified": ("Prepare and deliver a detailed product demo", "Book demo"),
    "Proposal": ("Follow up on the proposal and address objections", "Follow-up call"),
    "Negotiation": ("Finalize terms and move toward closing the deal", "Close deal"),
    "Won": ("Onboard the customer and schedule a check-in", "Schedule check-in"),
    "Lost": ("Send a re-engagement email in 30 days", "Re-engagement email"),
}


def compute_lead_score(customer, tasks, notes):
    score = 0
    reasons = []

    stage = customer.lead_status or "New"
    stage_pts = STAGE_WEIGHTS.get(stage, 10)
    score += stage_pts
    if stage_pts >= 50:
        reasons.append(f"+ Pipeline stage: {stage}")
    elif stage_pts <= 20:
        reasons.append(f"- Early pipeline stage: {stage}")

    revenue = customer.revenue or 0
    if revenue > 100000:
        score += 20
        reasons.append(f"+ High revenue potential (${revenue:,.0f})")
    elif revenue > 25000:
        score += 12
        reasons.append(f"+ Moderate revenue potential (${revenue:,.0f})")
    elif revenue > 0:
        score += 5
        reasons.append(f"+ Revenue potential (${revenue:,.0f})")
    else:
        reasons.append("- No revenue value set")

    priority = customer.priority or ""
    pri_pts = PRIORITY_WEIGHTS.get(priority, 0)
    score += pri_pts
    if priority == "High":
        reasons.append("+ Marked as high priority")
    elif priority == "Low":
        reasons.append("- Marked as low priority")

    now = datetime.now(timezone.utc)
    updated = customer.updated_at
    if updated:
        if updated.tzinfo is None:
            updated = updated.replace(tzinfo=timezone.utc)
        days_inactive = (now - updated).days
        if days_inactive > 14:
            score -= 15
            reasons.append(f"- No activity for {days_inactive} days")
        elif days_inactive <= 3:
            score += 10
            reasons.append(f"+ Active within last {days_inactive} days")
    else:
        score -= 10
        reasons.append("- No update timestamp recorded")

    open_tasks = [t for t in tasks if t.status != "Completed"]
    completed_tasks = [t for t in tasks if t.status == "Completed"]
    if completed_tasks:
        score += 5
        reasons.append(f"+ {len(completed_tasks)} completed task(s)")
    if open_tasks:
        overdue = [t for t in open_tasks if t.due_date and t.due_date.replace(tzinfo=None) < now.replace(tzinfo=None)]
        if overdue:
            score -= 10
            reasons.append(f"- {len(overdue)} overdue task(s)")

    if notes:
        score += 5
        reasons.append(f"+ {len(notes)} note(s) on file")

    if customer.company:
        score += 3
        reasons.append("+ Company information provided")
    if customer.phone:
        score += 3
        reasons.append("+ Phone contact available")

    score = max(0, min(100, score))

    if score >= 70:
        label = "High"
    elif score >= 40:
        label = "Medium"
    else:
        label = "Low"

    return score, label, reasons


def compute_next_best_action(customer):
    stage = customer.lead_status or "New"
    action, task_suggestion = NEXT_ACTION_MAP.get(stage, ("Follow up with the customer", "Follow-up call"))
    return action, task_suggestion


def get_follow_up_suggestions(customers, tasks):
    suggestions = []
    now = datetime.now(timezone.utc)

    for customer in customers:
        if customer.lead_status in ("Won", "Lost"):
            continue

        updated = customer.updated_at
        if updated:
            if updated.tzinfo is None:
                updated = updated.replace(tzinfo=timezone.utc)
            days_inactive = (now - updated).days
        else:
            days_inactive = 999

        if days_inactive < 7:
            continue

        customer_tasks = [t for t in tasks if t.customer_id == customer.id and t.status != "Completed"]
        has_pending = len(customer_tasks) > 0

        if days_inactive >= 21:
            urgency = "critical"
            message = f"This lead has been inactive for {days_inactive} days. They may have gone cold — re-engagement needed immediately."
        elif days_inactive >= 14:
            urgency = "high"
            message = f"This lead has been inactive for {days_inactive} days. Schedule a follow-up this week to keep momentum."
        elif days_inactive >= 10:
            urgency = "medium"
            message = f"No contact in {days_inactive} days. A quick check-in would help maintain engagement."
        else:
            urgency = "low"
            message = f"Last update was {days_inactive} days ago. Consider reaching out soon."

        suggestions.append({
            "customer_id": customer.id,
            "customer_name": customer.name,
            "company": customer.company,
            "days_inactive": days_inactive,
            "urgency": urgency,
            "message": message,
            "has_pending_tasks": has_pending,
            "stage": customer.lead_status or "New",
            "suggested_task": f"Follow up with {customer.name} regarding their requirements",
            "suggested_type": "Call" if days_inactive >= 14 else "Email",
        })

    suggestions.sort(key=lambda s: s["days_inactive"], reverse=True)
    return suggestions


def compute_smart_priority(customer, due_date=None):
    score = 0
    reasons = []

    revenue = customer.revenue or 0
    if revenue > 100000:
        score += 3
        reasons.append("high-revenue deal")
    elif revenue > 25000:
        score += 2
        reasons.append("moderate-revenue deal")

    stage = customer.lead_status or "New"
    if stage in ("Negotiation", "Proposal"):
        score += 2
        reasons.append(f"late-stage ({stage})")
    elif stage in ("Won", "Lost"):
        score += 0
    elif stage == "Qualified":
        score += 1
        reasons.append("qualified lead")

    if due_date:
        if due_date.tzinfo is None:
            due_date = due_date.replace(tzinfo=timezone.utc)
        now = datetime.now(timezone.utc)
        days_until = (due_date - now).days
        if days_until < 0:
            score += 3
            reasons.append("overdue")
        elif days_until <= 1:
            score += 2
            reasons.append("due soon")
        elif days_until <= 3:
            score += 1
            reasons.append("due this week")

    if score >= 5:
        return "High", reasons
    elif score >= 2:
        return "Medium", reasons
    else:
        return "Low", reasons


def generate_task_suggestion(customer, task_type=None):
    stage = customer.lead_status or "New"
    name = customer.name

    suggestions = {
        "Call": [
            f"Call {name} to discuss their current challenges and requirements",
            f"Follow-up call with {name} to review proposal details",
            f"Check-in call with {name} to maintain engagement",
        ],
        "Email": [
            f"Send follow-up email to {name} with updated information",
            f"Email {name} to schedule a demo or meeting",
            f"Send thank-you note to {name} after recent discussion",
        ],
        "Meeting": [
            f"Schedule product demo with {name} and their team",
            f"Book a strategy session with {name} to align on goals",
            f"Arrange a technical review meeting with {name}",
        ],
        "Todo": [
            f"Prepare materials for upcoming {name} interaction",
            f"Research {name}'s company for latest news and updates",
            f"Update CRM record for {name} with new information",
        ],
    }

    if task_type and task_type in suggestions:
        import random
        return random.choice(suggestions[task_type])

    stage_type_map = {
        "New": "Email",
        "Lead": "Call",
        "Contacted": "Email",
        "Qualified": "Meeting",
        "Proposal": "Call",
        "Negotiation": "Meeting",
        "Won": "Todo",
        "Lost": "Email",
    }
    suggested_type = stage_type_map.get(stage, "Call")
    import random
    return random.choice(suggestions.get(suggested_type, suggestions["Call"])), suggested_type
