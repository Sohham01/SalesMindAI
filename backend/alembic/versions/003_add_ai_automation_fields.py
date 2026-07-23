"""Add AI automation fields to customers and tasks

Revision ID: 003
Revises: 
Create Date: 2026-07-23
"""
from alembic import op
import sqlalchemy as sa

revision = "003"
down_revision = "002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE customers ADD COLUMN IF NOT EXISTS lead_score INTEGER DEFAULT 0")
    op.execute("ALTER TABLE customers ADD COLUMN IF NOT EXISTS lead_score_reasons TEXT")
    op.execute("ALTER TABLE customers ADD COLUMN IF NOT EXISTS next_best_action VARCHAR")
    op.execute("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority VARCHAR DEFAULT 'Medium'")


def downgrade() -> None:
    op.drop_column("tasks", "priority")
    op.drop_column("customers", "next_best_action")
    op.drop_column("customers", "lead_score_reasons")
    op.drop_column("customers", "lead_score")
