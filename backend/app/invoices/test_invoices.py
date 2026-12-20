import pytest

INVOICE = {
    "supplier": "Synthetic Supplies",
    "invoice_number": "S-001",
    "issue_date": "2026-01-01",
    "currency": "USD",
    "subtotal": "10.00",
    "tax": "2.00",
    "total": "12.00",
}


def test_authentication_is_required(anonymous_client):
    response = anonymous_client.get("/invoices")
    assert response.status_code == 401


def test_created_invoice_is_listed(client):
    created = client.post("/invoices", json=INVOICE)
    assert created.status_code == 201

    listed = client.get("/invoices")
    assert listed.json() == [created.json()]


def test_invoices_are_private_to_their_owner(client, other_headers):
    client.post("/invoices", json=INVOICE)

    response = client.get("/invoices", headers=other_headers)
    assert response.json() == []


def test_currency_is_saved_in_upper_case(client):
    response = client.post("/invoices", json=INVOICE | {"currency": "usd"})
    assert response.json()["currency"] == "USD"


@pytest.mark.parametrize("changes", [{"total": "11.00"}, {"currency": "U5D"}, {"tax": "-2.00", "total": "8.00"}])
def test_invalid_invoice_is_rejected(client, changes):
    response = client.post("/invoices", json=INVOICE | changes)
    assert response.status_code == 422
