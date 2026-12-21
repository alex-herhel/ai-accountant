"""Link an invoice to the document whose draft it confirms."""
from alembic import op
import sqlalchemy as sa

revision = "0004_invoice_document"
down_revision = "0003_extractions"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Batch mode also works on SQLite, which cannot add a foreign key to an existing table.
    with op.batch_alter_table("invoices") as batch:
        batch.add_column(sa.Column("document_id", sa.Uuid(), nullable=True))
        batch.create_foreign_key(
            "fk_invoices_document_id_documents", "documents", ["document_id"], ["id"], ondelete="SET NULL"
        )
        batch.create_index("ix_invoices_document_id", ["document_id"], unique=True)


def downgrade() -> None:
    with op.batch_alter_table("invoices") as batch:
        batch.drop_index("ix_invoices_document_id")
        batch.drop_constraint("fk_invoices_document_id_documents", type_="foreignkey")
        batch.drop_column("document_id")
