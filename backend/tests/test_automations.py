"""Unit tests for deterministic CRM lead scoring and follow-up automations."""

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from app.services.automations import (
    compute_lead_score,
    compute_next_best_action,
    compute_smart_priority,
    generate_task_suggestion,
    get_follow_up_suggestions,
)


def _make_customer(**overrides):
    defaults = {
        "id": 1,
        "name": "Arjun Mehta",
        "company": "BrightLabs",
        "phone": "+91-9999999999",
        "lead_status": "Proposal",
        "revenue": 120000,
        "priority": "High",
        "updated_at": datetime.now(timezone.utc) - timedelta(days=1),
    }
    defaults.update(overrides)
    return SimpleNamespace(**defaults)


def test_compute_lead_score_high_value_active_lead():
    customer = _make_customer()
    tasks = [SimpleNamespace(status="Completed", due_date=None)]
    notes = [SimpleNamespace(id=1)]

    score, label, reasons = compute_lead_score(customer, tasks, notes)
    assert score == 100
    assert label == "High"
    assert any("Proposal" in r for r in reasons)
    assert any("High revenue" in r for r in reasons)


def test_compute_lead_score_penalizes_inactivity_and_overdue_tasks():
    now = datetime.now(timezone.utc)
    customer = _make_customer(
        lead_status="New",
        revenue=0,
        priority="Low",
        company="",
        phone="",
        updated_at=now - timedelta(days=25),
    )
    overdue_task = SimpleNamespace(status="Pending", due_date=now - timedelta(days=3))

    score, label, reasons = compute_lead_score(customer, [overdue_task], [])
    assert score == 0
    assert label == "Low"
    assert any("overdue" in r.lower() for r in reasons)
    assert any("No activity" in r for r in reasons)


def test_follow_up_suggestions_sorts_by_inactivity_and_skips_closed():
    now = datetime.now(timezone.utc)
    customers = [
        _make_customer(id=1, name="Cold Lead", lead_status="Qualified", updated_at=now - timedelta(days=24)),
        _make_customer(id=2, name="Warm Lead", lead_status="Contacted", updated_at=now - timedelta(days=11)),
        _make_customer(id=3, name="Recent Lead", lead_status="New", updated_at=now - timedelta(days=2)),
        _make_customer(id=4, name="Closed Won", lead_status="Won", updated_at=now - timedelta(days=40)),
    ]

    suggestions = get_follow_up_suggestions(customers, tasks=[])
    assert [s["customer_name"] for s in suggestions] == ["Cold Lead", "Warm Lead"]
    assert suggestions[0]["urgency"] == "critical"
    assert suggestions[0]["suggested_type"] == "Call"
    assert suggestions[1]["urgency"] == "medium"
    assert suggestions[1]["suggested_type"] == "Email"


def test_compute_smart_priority_and_next_best_action():
    now = datetime.now(timezone.utc)
    customer = _make_customer(lead_status="Negotiation", revenue=150000)

    priority, reasons = compute_smart_priority(customer, due_date=now - timedelta(days=1))
    assert priority == "High"
    assert "overdue" in reasons

    action, task_label = compute_next_best_action(customer)
    assert "closing" in action.lower()
    assert task_label == "Close deal"

    text, suggested_type = generate_task_suggestion(customer)
    assert customer.name in text
    assert suggested_type == "Meeting"
