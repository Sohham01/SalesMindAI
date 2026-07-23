from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, case, and_
from datetime import datetime, timedelta, timezone
from collections import defaultdict

from app.database.database import get_db
from app.models.customer import Customer
from app.models.task import Task
from app.models.activity_log import ActivityLog
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

STAGE_ORDER = ["New", "Lead", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]


def get_date_range(range_value):
    now = datetime.now(timezone.utc)
    if range_value == "30D":
        start = now - timedelta(days=30)
        return start, now, "date"
    elif range_value == "6M":
        start = now - timedelta(days=180)
        return start, now, "month"
    elif range_value == "Q":
        quarter = (now.month - 1) // 3
        start = datetime(now.year, quarter * 3 + 1, 1, tzinfo=timezone.utc)
        return start, now, "quarter"
    elif range_value == "1Y":
        start = datetime(now.year - 1, now.month, 1, tzinfo=timezone.utc)
        return start, now, "year"
    else:
        start = now - timedelta(days=30)
        return start, now, "date"


@router.get("/")
def get_analytics(
    date_range: str = "30D",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)
    today = datetime(now.year, now.month, now.day, tzinfo=timezone.utc)

    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()
    tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    activities = db.query(ActivityLog).filter(ActivityLog.user_id == current_user.id).order_by(ActivityLog.created_at.desc()).limit(50).all()
    all_activities = db.query(ActivityLog).filter(ActivityLog.user_id == current_user.id).all()

    total_customers = len(customers)
    pipeline_value = sum((c.revenue or 0) for c in customers if c.lead_status != "Lost") if customers else 0
    total_revenue = sum(c.revenue or 0 for c in customers)
    won_customers = [c for c in customers if c.lead_status == "Won"]
    won_revenue = sum(c.revenue or 0 for c in won_customers)
    lost_customers = [c for c in customers if c.lead_status == "Lost"]
    lost_revenue = sum(c.revenue or 0 for c in lost_customers)
    avg_deal_value = won_revenue / len(won_customers) if won_customers else 0

    this_quarter_start = datetime(now.year, (now.month - 1) // 3 * 3 + 1, 1, tzinfo=timezone.utc)
    revenue_this_quarter = sum(c.revenue or 0 for c in customers if c.created_at and c.created_at >= this_quarter_start)

    open_tasks = [t for t in tasks if t.status != "Completed"]
    overdue_tasks = [t for t in open_tasks if t.due_date and t.due_date < now]
    completed_tasks = [t for t in tasks if t.status == "Completed"]
    tasks_due_today = len([t for t in tasks if t.due_date and t.due_date.date() == today.date()])
    this_week_start = today - timedelta(days=today.weekday())
    task_week_end = this_week_start + timedelta(days=7)
    tasks_due_this_week = len([t for t in tasks if t.due_date and this_week_start <= t.due_date <= task_week_end])

    completion_rate = round((len(completed_tasks) / len(tasks) * 100)) if tasks else 0
    lead_conversion = round((len(won_customers) / total_customers * 100)) if total_customers else 0
    win_rate = round((len(won_customers) / (len(won_customers) + len(lost_customers)) * 100)) if (won_customers or lost_customers) else 0
    loss_rate = 100 - win_rate if (won_customers or lost_customers) else 0
    proposal_count = len([c for c in customers if c.lead_status == "Proposal"])
    proposal_conversion_rate = round((len(won_customers) / proposal_count * 100)) if proposal_count else 0

    this_month_start = datetime(now.year, now.month, 1, tzinfo=timezone.utc)
    new_customers_this_month = len([c for c in customers if c.created_at and c.created_at >= this_month_start])

    month_keys = []
    for i in range(6):
        target_month = now.month - 5 + i
        target_year = now.year
        while target_month < 1:
            target_month += 12
            target_year -= 1
        d = datetime(target_year, target_month, 1, tzinfo=timezone.utc)
        month_keys.append({"key": f"{d.year}-{d.month}", "label": d.strftime("%b")})
    monthly_revenue = []
    for m in month_keys:
        rev = sum(c.revenue or 0 for c in customers if c.created_at and f"{c.created_at.year}-{c.created_at.month}" == m["key"])
        monthly_revenue.append({"month": m["label"], "revenue": rev})

    latest_revenue = monthly_revenue[-1]["revenue"] if monthly_revenue else 0
    previous_revenue = monthly_revenue[-2]["revenue"] if len(monthly_revenue) >= 2 else 0
    growth = ((latest_revenue - previous_revenue) / previous_revenue * 100) if previous_revenue else (100 if latest_revenue else 0)

    pipeline = []
    for stage in STAGE_ORDER:
        count = len([c for c in customers if (c.lead_status or "New") == stage])
        pipeline.append({"stage": stage, "customers": count})

    sources = defaultdict(int)
    for c in customers:
        source = c.source or "Other"
        sources[source] += 1
    top_sources = [{"name": k, "value": v} for k, v in sorted(sources.items(), key=lambda x: x[1], reverse=True)]

    revenue_by_source = defaultdict(float)
    for c in customers:
        source = c.source or "Other"
        revenue_by_source[source] += c.revenue or 0
    revenueBySource = [{"name": k, "revenue": v} for k, v in sorted(revenue_by_source.items(), key=lambda x: x[1], reverse=True)]

    task_status_counts = defaultdict(int)
    for t in tasks:
        task_status_counts[t.status or "Pending"] += 1
    taskStatusDistribution = [{"name": k, "value": v} for k, v in sorted(task_status_counts.items(), key=lambda x: x[1], reverse=True)]

    industry_revenue = defaultdict(float)
    industry_counts = defaultdict(int)
    for c in customers:
        ind = c.industry or "Other"
        industry_revenue[ind] += c.revenue or 0
        industry_counts[ind] += 1
    revenueByIndustry = [{"industry": k, "revenue": v, "count": industry_counts[k]} for k, v in sorted(industry_revenue.items(), key=lambda x: x[1], reverse=True)]

    priority_revenue = defaultdict(float)
    priority_counts = defaultdict(int)
    for c in customers:
        p = c.priority or "Medium"
        priority_revenue[p] += c.revenue or 0
        priority_counts[p] += 1
    revenueByPriority = [{"priority": k, "revenue": v, "count": priority_counts[k]} for k, v in sorted(priority_revenue.items(), key=lambda x: x[1], reverse=True)]

    won_lost_trend = []
    for i in range(6):
        target_month = now.month - 5 + i
        target_year = now.year
        while target_month < 1:
            target_month += 12
            target_year -= 1
        d = datetime(target_year, target_month, 1, tzinfo=timezone.utc)
        month_end = datetime(d.year, d.month + 1, 1, tzinfo=timezone.utc) if d.month < 12 else datetime(d.year + 1, 1, 1, tzinfo=timezone.utc)
        won_rev = sum(c.revenue or 0 for c in customers if c.lead_status == "Won" and c.created_at and d <= c.created_at < month_end)
        lost_rev = sum(c.revenue or 0 for c in customers if c.lead_status == "Lost" and c.created_at and d <= c.created_at < month_end)
        won_lost_trend.append({"month": d.strftime("%b"), "won": won_rev, "lost": lost_rev})

    stage_counts = {}
    for stage in STAGE_ORDER:
        stage_counts[stage] = len([c for c in customers if (c.lead_status or "New") == stage])
    stage_conversion = []
    for i in range(len(STAGE_ORDER) - 2):
        from_stage = STAGE_ORDER[i]
        to_stage = STAGE_ORDER[i + 1]
        from_count = stage_counts.get(from_stage, 0)
        to_count = stage_counts.get(to_stage, 0)
        won_count = stage_counts.get("Won", 0)
        total_won_lost = won_count + stage_counts.get("Lost", 0)
        if from_stage == "New":
            rate = round(won_count / from_count * 100) if from_count else 0
        else:
            rate = round(to_count / from_count * 100) if from_count else 0
        stage_conversion.append({"from": from_stage, "to": to_stage, "count": from_count, "rate": rate})

    stage_prob = {
        "New": 0.10, "Lead": 0.20, "Contacted": 0.35, "Qualified": 0.50,
        "Proposal": 0.65, "Negotiation": 0.80, "Won": 1.0, "Lost": 0.0,
    }
    forecast_value = sum(
        (c.revenue or 0) * stage_prob.get(c.lead_status or "New", 0.1)
        for c in customers if c.lead_status not in ["Won", "Lost"]
    )

    start, end, group_by = get_date_range(date_range)
    revenue_trend_data = []
    if group_by == "date":
        for i in range(30):
            d = end - timedelta(days=29 - i)
            d_start = datetime(d.year, d.month, d.day, tzinfo=timezone.utc)
            d_end = d_start + timedelta(days=1)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and d_start <= c.created_at < d_end)
            revenue_trend_data.append({"date": d.strftime("%b %d"), "revenue": rev})
    elif group_by == "month":
        current = start
        while current <= end:
            month_end = datetime(current.year, current.month + 1, 1, tzinfo=timezone.utc) if current.month < 12 else datetime(current.year + 1, 1, 1, tzinfo=timezone.utc)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < month_end)
            revenue_trend_data.append({"month": current.strftime("%b %Y"), "revenue": rev})
            current = month_end
    elif group_by == "quarter":
        current = start
        while current <= end:
            quarter = (current.month - 1) // 3 + 1
            quarter_end = datetime(current.year + (quarter // 4), (quarter % 4) * 3 + 1, 1, tzinfo=timezone.utc) if quarter < 4 else datetime(current.year + 1, 1, 1, tzinfo=timezone.utc)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < quarter_end)
            revenue_trend_data.append({"quarter": f"Q{quarter} {current.year}", "revenue": rev})
            current = quarter_end
    elif group_by == "year":
        current = start
        while current <= end:
            year_end = datetime(current.year + 1, 1, 1, tzinfo=timezone.utc)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < year_end)
            revenue_trend_data.append({"year": str(current.year), "revenue": rev})
            current = year_end

    customer_growth = []
    for i in range(6):
        target_month = now.month - 5 + i
        target_year = now.year
        while target_month < 1:
            target_month += 12
            target_year -= 1
        d = datetime(target_year, target_month, 1, tzinfo=timezone.utc)
        month_end = datetime(d.year, d.month + 1, 1, tzinfo=timezone.utc) if d.month < 12 else datetime(d.year + 1, 1, 1, tzinfo=timezone.utc)
        new_count = len([c for c in customers if c.created_at and d <= c.created_at < month_end])
        active_count = len([c for c in customers if c.lead_status and c.lead_status not in ["New", "Lost"] and c.created_at and c.created_at < month_end])
        customer_growth.append({"month": d.strftime("%b"), "new": new_count, "active": active_count})

    city_counts = defaultdict(int)
    for c in customers:
        if c.city:
            city_counts[c.city] += 1
    customer_distribution = [{"city": k, "customers": v} for k, v in sorted(city_counts.items(), key=lambda x: x[1], reverse=True)[:10]]

    stage_revenue = []
    for stage in STAGE_ORDER:
        stage_customers = [c for c in customers if (c.lead_status or "New") == stage]
        revenue = sum(c.revenue or 0 for c in stage_customers)
        stage_revenue.append({"stage": stage, "revenue": revenue})

    task_completion = {
        "completed": len(completed_tasks),
        "pending": len([t for t in open_tasks if not (t.due_date and t.due_date < now)]),
        "overdue": len(overdue_tasks),
    }

    upcoming = sorted(open_tasks, key=lambda t: t.due_date or now)[:20]
    grouped_upcoming = defaultdict(list)
    for task in upcoming:
        if task.due_date:
            day_key = task.due_date.strftime("%B %d, %Y")
            grouped_upcoming[day_key].append({
                "id": task.id,
                "title": task.title,
                "task_type": task.task_type,
                "due_date": task.due_date.isoformat(),
                "status": task.status,
            })

    sorted_grouped = dict(sorted(grouped_upcoming.items(), key=lambda x: x[0]))

    return {
        "kpis": {
            "totalCustomers": total_customers,
            "pipelineValue": pipeline_value,
            "monthlyRevenue": latest_revenue,
            "revenueThisQuarter": revenue_this_quarter,
            "avgDealValue": avg_deal_value,
            "wonRevenue": won_revenue,
            "lostRevenue": lost_revenue,
            "revenueGrowth": growth,
            "activeCustomers": len([c for c in customers if c.lead_status and c.lead_status not in ["New", "Lost"]]),
            "newCustomersThisMonth": new_customers_this_month,
            "leadConversionRate": lead_conversion,
            "winRate": win_rate,
            "lossRate": loss_rate,
            "proposalConversionRate": proposal_conversion_rate,
            "openTasks": len(open_tasks),
            "completedTasks": len(completed_tasks),
            "overdueTasks": len(overdue_tasks),
            "tasksDueToday": tasks_due_today,
            "tasksDueThisWeek": tasks_due_this_week,
            "completionRate": completion_rate,
            "dealsWon": len(won_customers),
            "dealsLost": len(lost_customers),
            "qualifiedLeads": len([c for c in customers if c.lead_status == "Qualified"]),
            "aiEmailsGenerated": len([a for a in all_activities if a.action and "email" in a.action.lower() and "ai" in a.action.lower()]),
            "aiSummariesCreated": len([a for a in all_activities if a.action and "meeting summary" in a.action.lower()]),
            "leadsAnalyzedByAI": len([a for a in all_activities if a.action and "lead score" in a.action.lower()]),
            "hotLeads": len([c for c in customers if c.lead_status in ("Won", "Proposal", "Negotiation") or (c.revenue or 0) > 100000]),
            "coldLeads": len([c for c in customers if c.lead_status in ("New", "Lost")]),
            "avgLeadScore": round(sum(c.lead_score or 0 for c in customers) / len(customers)) if customers else 0,
            "followupsDueToday": tasks_due_today,
            "followupsMissed": len([c for c in customers if c.lead_status not in ("Won", "Lost")]),
            "customersWithoutFollowup": len([c for c in customers if c.lead_status not in ("Won", "Lost")]),
            "longestIdleLead": max(((now - c.created_at.replace(tzinfo=timezone.utc) if c.created_at and c.created_at.tzinfo is None else now - c.created_at).days if c.created_at else 0) for c in customers) if customers else 0,
        },
        "pipeline": pipeline,
        "revenueTrendData": revenue_trend_data,
        "customerGrowth": customer_growth,
        "customerDistribution": customer_distribution,
        "stageRevenue": stage_revenue,
        "taskCompletion": task_completion,
        "sources": top_sources,
        "revenueBySource": revenueBySource,
        "taskStatusDistribution": taskStatusDistribution,
        "upcoming": sorted_grouped,
        "revenueByIndustry": revenueByIndustry,
        "revenueByPriority": revenueByPriority,
        "wonLostTrend": won_lost_trend,
        "stageConversion": stage_conversion,
        "revenueForecast": forecast_value,
        "sortedActivities": [
            {
                "id": a.id,
                "action": a.action,
                "details": a.details,
                "created_at": a.created_at.isoformat() if a.created_at else None,
                "user_id": a.user_id,
            }
            for a in activities
        ],
    }
