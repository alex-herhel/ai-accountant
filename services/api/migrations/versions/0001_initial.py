"""Initial users and invoices schema."""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table("users", sa.Column("id", sa.Uuid(), primary_key=True), sa.Column("email", sa.String(320), nullable=False), sa.Column("password_hash", sa.String(255), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False))
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table("invoices", sa.Column("id", sa.Uuid(), primary_key=True), sa.Column("owner_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False), sa.Column("supplier", sa.String(200), nullable=False), sa.Column("invoice_number", sa.String(100), nullable=False), sa.Column("issue_date", sa.Date(), nullable=False), sa.Column("currency", sa.String(3), nullable=False), sa.Column("subtotal", sa.Numeric(12, 2), nullable=False), sa.Column("tax", sa.Numeric(12, 2), nullable=False), sa.Column("total", sa.Numeric(12, 2), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False))
    op.create_index("ix_invoices_owner_id", "invoices", ["owner_id"])


def downgrade() -> None:
    op.drop_table("invoices")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
