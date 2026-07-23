"""Add revenue column (aliased from deal_value)

Revision ID: 002
Revises: 001
Create Date: 2026-07-10
"""
from alembic import op
import sqlalchemy as sa

revision = "002"
down_revision = "001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("customers", sa.Column("revenue", sa.Float(), server_default="0"))


def downgrade() -> None:
    op.drop_column("customers", "revenue")
