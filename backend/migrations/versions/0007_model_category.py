"""Keep the model's category guess with the draft."""
from alembic import op
import sqlalchemy as sa

revision = "0007_model_category"
down_revision = "0006_category_suggestion"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("extractions") as batch:
        batch.add_column(sa.Column("category", sa.String(32), nullable=True))
        batch.add_column(sa.Column("category_confidence", sa.Numeric(3, 2), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("extractions") as batch:
        batch.drop_column("category_confidence")
        batch.drop_column("category")
