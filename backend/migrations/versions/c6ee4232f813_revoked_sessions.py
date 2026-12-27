"""Block a login and its renewals without storing bearer tokens."""

import sqlalchemy as sa
from alembic import op

revision = "c6ee4232f813"
down_revision = "12ac3f2933c9"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "revoked_sessions",
        sa.Column("session_id", sa.Uuid(), primary_key=True),
        sa.Column("client", sa.String(), primary_key=True),
    )


def downgrade() -> None:
    op.drop_table("revoked_sessions")
