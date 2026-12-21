"""Give an invoice an expense category."""
from alembic import op
import sqlalchemy as sa

revision = "0005_invoice_category"
down_revision = "0004_invoice_document"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Nullable: invoices created before categories keep no category.
    with op.batch_alter_table("invoices") as batch:
        batch.add_column(sa.Column("category", sa.String(32), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("invoices") as batch:
        batch.drop_column("category")
