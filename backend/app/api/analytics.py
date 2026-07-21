from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, case, and_
from datetime import datetime, timedelta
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

STAGE_ORDER = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"]


def get_date_range(range_value):
    now = datetime.utcnow()
    if range_value == "30D":
        start = now - timedelta(days=30)
        return start, now, "date"
    elif range_value == "6M":
        start = now - timedelta(days=180)
        return start, now, "month"
    elif range_value == "Q":
        quarter = (now.month - 1) // 3
        start = datetime(now.year, quarter * 3 + 1, 1)
        return start, now, "quarter"
    elif range_value == "1Y":
        start = datetime(now.year - 1, now.month, 1)
        return start, now, "year"
    else:
        start = now - timedelta(days=30)
        return start, now, "date"


@router.get("/")
def get_analytics(
    range: str = "30D",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.utcnow()
    today = datetime(now.year, now.month, now.day)

    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()
    tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    activities = db.query(ActivityLog).filter(ActivityLog.user_id == current_user.id).order_by(ActivityLog.created_at.desc()).limit(50).all()

    # KPIs
    total_customers = len(customers)
    pipeline_value = sum((c.revenue or 0) for c in customers if c.lead_status != "Lost") if customers else 0
    total_revenue = sum(c.revenue or 0 for c in customers)
    won_customers = [c for c in customers if c.lead_status == "Won"]
    won_revenue = sum(c.revenue or 0 for c in won_customers)
    lost_customers = [c for c in customers if c.lead_status == "Lost"]
    lost_revenue = sum(c.revenue or 0 for c in lost_customers)
    avg_deal_value = won_revenue / len(won_customers) if won_customers else 0

    this_quarter_start = datetime(now.year, (now.month - 1) // 3 * 3 + 1, 1)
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

    this_month_start = datetime(now.year, now.month, 1)
    new_customers_this_month = len([c for c in customers if c.created_at and c.created_at >= this_month_start])

    month_keys = []
    for i in range(6):
        d = datetime(now.year, now.month - 5 + i, 1)
        month_keys.append({"key": f"{d.year}-{d.month}", "label": d.strftime("%b")})
    monthly_revenue = []
    for m in month_keys:
        rev = sum(c.revenue or 0 for c in customers if c.created_at and f"{c.created_at.year}-{c.created_at.month}" == m.key)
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

    # Revenue trend based on range
    start, end, group_by = get_date_range(range)
    revenue_trend_data = []
    if group_by == "date":
        for i in range(30):
            d = end - timedelta(days=29 - i)
            d_start = datetime(d.year, d.month, d.day)
            d_end = d_start + timedelta(days=1)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and d_start <= c.created_at < d_end)
            revenue_trend_data.append({"date": d.strftime("%b %d"), "revenue": rev})
    elif group_by == "month":
        current = start
        while current <= end:
            month_end = datetime(current.year, current.month + 1, 1) if current.month < 12 else datetime(current.year + 1, 1, 1)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < month_end)
            revenue_trend_data.append({"month": current.strftime("%b %Y"), "revenue": rev})
            current = month_end
    elif group_by == "quarter":
        current = start
        while current <= end:
            quarter = (current.month - 1) // 3 + 1
            quarter_end = datetime(current.year + (quarter // 4), (quarter % 4) * 3 + 1, 1) if quarter < 4 else datetime(current.year + 1, 1, 1)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < quarter_end)
            revenue_trend_data.append({"quarter": f"Q{quarter} {current.year}", "revenue": rev})
            current = quarter_end
    elif group_by == "year":
        current = start
        while current <= end:
            year_end = datetime(current.year + 1, 1, 1)
            rev = sum(c.revenue or 0 for c in customers if c.created_at and current <= c.created_at < year_end)
            revenue_trend_data.append({"year": str(current.year), "revenue": rev})
            current = year_end

    # Customer growth (new vs active over last 6 months)
    customer_growth = []
    for i in range(6):
        d = datetime(now.year, now.month - 5 + i, 1)
        month_end = datetime(d.year, d.month + 1, 1) if d.month < 12 else datetime(d.year + 1, 1, 1)
        new_count = len([c for c in customers if c.created_at and d <= c.created_at < month_end])
        active_count = len([c for c in customers if c.lead_status and c.lead_status not in ["New", "Lost"] and c.created_at and c.created_at < month_end])
        customer_growth.append({"month": d.strftime("%b"), "new": new_count, "active": active_count})

    # Customer distribution by city
    city_counts = defaultdict(int)
    for c in customers:
        if c.city:
            city_counts[c.city] += 1
    customer_distribution = [{"city": k, "customers": v} for k, v in sorted(city_counts.items(), key=lambda x: x[1], reverse=True)[:10]]

    # Revenue by stage
    stage_revenue = []
    for stage in STAGE_ORDER:
        stage_customers = [c for c in customers if (c.lead_status or "New") == stage]
        revenue = sum(c.revenue or 0 for c in stage_customers)
        stage_revenue.append({"stage": stage, "revenue": revenue})

    # Task completion stats
    task_completion = {
        "completed": len(completed_tasks),
        "pending": len([t for t in open_tasks if not (t.due_date and t.due_date < now)]),
        "overdue": len(overdue_tasks),
    }

    # Upcoming tasks grouped by day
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

    # Sort by date keys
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
        },
        "pipeline": pipeline,
        "revenueTrendData": revenue_trend_data,
        "customerGrowth": customer_growth,
        "customerDistribution": customer_distribution,
        "stageRevenue": stage_revenue,
        "taskCompletion": task_completion,
        "sources": top_sources,
        "upcoming": sorted_grouped,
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
