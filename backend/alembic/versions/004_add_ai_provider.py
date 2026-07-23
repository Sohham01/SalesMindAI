"""Add ai_provider column to settings.

Revision ID: 004
Revises: 003
Create Date: 2026-07-23
"""
from alembic import op
import sqlalchemy as sa

revision = "004"
down_revision = "003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("""
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM information_schema.columns
                WHERE table_name = 'settings' AND column_name = 'ai_provider'
            ) THEN
                ALTER TABLE settings ADD COLUMN ai_provider VARCHAR DEFAULT 'auto';
            END IF;
        END $$;
    """)


def downgrade() -> None:
    op.execute("""
        DO $$
        BEGIN
            IF EXISTS (
                SELECT 1 FROM information_schema.columns
                WHERE table_name = 'settings' AND column_name = 'ai_provider'
            ) THEN
                ALTER TABLE settings DROP COLUMN ai_provider;
            END IF;
        END $$;
    """)
