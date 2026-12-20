from datetime import date
from decimal import Decimal
from uuid import uuid4

import pytest

from app.checks.service import check_draft
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceDraft

TODAY = date(2026, 12, 20)
FIELDS = {
    "supplier": "Harbor Logistics Ltd.",
    "invoice_number": "HL-2041",
    "issue_date": date(2026, 11, 5),
    "currency": "EUR",
    "subtotal": Decimal("100.00"),
    "tax": Decimal("19.00"),
    "total": Decimal("119.00"),
}


def draft(**changes):
    return InvoiceDraft(**(FIELDS | changes))


def invoice(**changes):
    return Invoice(id=uuid4(), **(FIELDS | changes))


def codes(warnings):
    return [warning.code for warning in warnings]


def test_consistent_draft_has_no_warnings():
    other = invoice(invoice_number="HL-2042", issue_date=date(2026, 11, 6))
    assert check_draft(draft(), [other], TODAY) == []


def test_empty_draft_has_no_warnings():
    empty = InvoiceDraft(**dict.fromkeys(FIELDS))
    assert check_draft(empty, [invoice()], TODAY) == []


def test_total_mismatch_is_explained():
    inconsistent = draft(total=Decimal("119.01"))
    warning = check_draft(inconsistent, [], TODAY)[0]
    assert warning.code == "total_mismatch"
    assert warning.message == "Subtotal 100.00 plus tax 19.00 is 119.00, but the total is 119.01."


def test_decimal_amounts_are_added_exactly():
    amounts = {"subtotal": Decimal("0.10"), "tax": Decimal("0.20"), "total": Decimal("0.30")}
    consistent = draft(**amounts)
    assert check_draft(consistent, [], TODAY) == []


@pytest.mark.parametrize("name", ["subtotal", "tax", "total"])
def test_total_is_not_checked_when_an_amount_is_missing(name):
    incomplete = draft(**{name: None})
    assert check_draft(incomplete, [], TODAY) == []


@pytest.mark.parametrize(
    ("issue_date", "expected"),
    [(TODAY, []), (date(2026, 12, 21), []), (date(2026, 12, 22), ["future_issue_date"])],
)
def test_future_issue_date(issue_date, expected):
    dated = draft(issue_date=issue_date)
    warnings = check_draft(dated, [], TODAY)
    assert codes(warnings) == expected


def test_same_number_is_a_duplicate_despite_formatting():
    existing = invoice(
        supplier="HARBOR  Logistics Ltd", invoice_number="hl 2041", issue_date=date(2026, 1, 1), total=Decimal("5.00")
    )
    warnings = check_draft(draft(), [existing], TODAY)
    assert codes(warnings) == ["duplicate_number"]
    assert warnings[0].invoice_ids == [existing.id]


def test_same_date_and_amount_with_another_number_is_similar():
    existing = invoice(invoice_number="HL-9999")
    warnings = check_draft(draft(), [existing], TODAY)
    assert codes(warnings) == ["similar_invoice"]
    assert warnings[0].invoice_ids == [existing.id]


def test_one_invoice_is_reported_by_one_duplicate_rule():
    warnings = check_draft(draft(), [invoice()], TODAY)
    assert codes(warnings) == ["duplicate_number"]


@pytest.mark.parametrize(
    "changes",
    [
        {"supplier": "Another Supplier"},
        {"invoice_number": "HL-1", "currency": "USD"},
        {"invoice_number": "HL-1", "total": Decimal("119.01")},
    ],
)
def test_different_invoices_are_not_duplicates(changes):
    assert check_draft(draft(), [invoice(**changes)], TODAY) == []


def test_number_without_letters_and_digits_does_not_match():
    unreadable = draft(invoice_number="---", total=None)
    existing = invoice(invoice_number="###")
    assert check_draft(unreadable, [existing], TODAY) == []


def test_supplier_without_letters_and_digits_does_not_match():
    unreadable = draft(supplier="***")
    existing = invoice(supplier="!!!")
    assert check_draft(unreadable, [existing], TODAY) == []
