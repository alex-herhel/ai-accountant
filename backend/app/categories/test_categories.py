from datetime import date, datetime, timezone
from decimal import Decimal

import pytest

from app.categories.service import suggest_category
from app.extraction.models import Extraction
from app.invoices.models import Invoice


def add_invoice(owner_id, supplier, category, session_factory, created_at=None):
    invoice = Invoice(
        owner_id=owner_id,
        supplier=supplier,
        invoice_number="S-1",
        issue_date=date(2026, 11, 5),
        currency="EUR",
        subtotal=Decimal("10.00"),
        tax=Decimal("0.00"),
        total=Decimal("10.00"),
        category=category,
    )
    # Left out, the database sets the current time.
    if created_at is not None:
        invoice.created_at = created_at
    with session_factory.begin() as db:
        db.add(invoice)


def suggest(supplier, owner, session_factory, category=None, confidence=None):
    draft = Extraction(supplier=supplier, category=category, category_confidence=confidence)
    with session_factory() as db:
        return suggest_category(draft, owner.id, db)


def test_earlier_choice_for_the_supplier_wins(owner, session_factory):
    # The user filed this hosting company under software; a keyword rule must not override that.
    add_invoice(owner.id, "Cloudline Hosting", "software", session_factory)

    suggestion = suggest("CLOUDLINE hosting", owner, session_factory)
    assert (suggestion.category, suggestion.source) == ("software", "history")
    assert suggestion.needs_review is False


def test_newest_choice_for_the_supplier_wins(owner, session_factory):
    older = datetime(2026, 11, 1, tzinfo=timezone.utc)
    newer = datetime(2026, 12, 1, tzinfo=timezone.utc)
    add_invoice(owner.id, "Cloudline Hosting", "cloud_hosting", session_factory, newer)
    add_invoice(owner.id, "Cloudline Hosting", "software", session_factory, older)

    suggestion = suggest("Cloudline Hosting", owner, session_factory)
    assert suggestion.category == "cloud_hosting"


def test_uncategorized_invoices_are_no_history(owner, session_factory):
    add_invoice(owner.id, "Synthetic Studio", None, session_factory)

    suggestion = suggest("Synthetic Studio", owner, session_factory)
    assert suggestion.source == "none"


def test_other_users_invoices_are_no_history(owner, other_user, session_factory):
    add_invoice(other_user.id, "Synthetic Studio", "marketing", session_factory)

    suggestion = suggest("Synthetic Studio", owner, session_factory)
    assert suggestion.source == "none"


@pytest.mark.parametrize(
    ("supplier", "category"),
    [
        ("Northwind Office Supplies", "office_supplies"),
        ("Harbor Logistics", "shipping"),
        ("Atelier Lumen Design", "professional_services"),
    ],
)
def test_keyword_in_the_supplier_name_gives_a_category(owner, session_factory, supplier, category):
    suggestion = suggest(supplier, owner, session_factory)
    assert (suggestion.category, suggestion.source) == (category, "rule")
    assert suggestion.needs_review is False


@pytest.mark.parametrize("supplier", ["Synthetic Studio", None, ""])
def test_unknown_supplier_needs_review(owner, session_factory, supplier):
    suggestion = suggest(supplier, owner, session_factory)
    assert (suggestion.category, suggestion.confidence, suggestion.source) == ("other", 0.0, "none")
    assert suggestion.needs_review is True


def test_model_guess_is_used_last(owner, session_factory):
    suggestion = suggest("Synthetic Studio", owner, session_factory, "marketing", Decimal("0.85"))
    assert (suggestion.category, suggestion.confidence, suggestion.source) == ("marketing", 0.85, "model")
    assert suggestion.needs_review is False


def test_unsure_model_guess_needs_review(owner, session_factory):
    suggestion = suggest(None, owner, session_factory, "travel", Decimal("0.40"))
    assert (suggestion.source, suggestion.needs_review) == ("model", True)


def test_rule_beats_the_model_guess(owner, session_factory):
    suggestion = suggest("Harbor Logistics", owner, session_factory, "travel", Decimal("0.90"))
    assert (suggestion.category, suggestion.source) == ("shipping", "rule")
