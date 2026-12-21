"""Keep the category suggestion next to the category of a confirmed invoice."""
from alembic import op
import sqlalchemy as sa

revision = "0006_category_suggestion"
down_revision = "0005_invoice_category"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("invoices") as batch:
        batch.add_column(sa.Column("suggested_category", sa.String(32), nullable=True))
        batch.add_column(sa.Column("category_confidence", sa.Numeric(3, 2), nullable=True))
        batch.add_column(sa.Column("category_source", sa.String(16), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("invoices") as batch:
        batch.drop_column("category_source")
        batch.drop_column("category_confidence")
        batch.drop_column("suggested_category")
