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
    op.add_column("customers", sa.Column("lead_score", sa.Integer(), server_default="0"))
    op.add_column("customers", sa.Column("lead_score_reasons", sa.Text(), nullable=True))
    op.add_column("customers", sa.Column("next_best_action", sa.String(), nullable=True))
    op.add_column("tasks", sa.Column("priority", sa.String(), server_default="Medium"))


def downgrade() -> None:
    op.drop_column("tasks", "priority")
    op.drop_column("customers", "next_best_action")
    op.drop_column("customers", "lead_score_reasons")
    op.drop_column("customers", "lead_score")
