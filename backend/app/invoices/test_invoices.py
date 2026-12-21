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

MISSING_ID = "00000000-0000-0000-0000-000000000000"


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


def test_own_invoice_is_returned(client):
    created = client.post("/invoices", json=INVOICE).json()

    response = client.get(f"/invoices/{created['id']}")
    assert response.json() == created


def test_foreign_invoice_looks_missing(client, other_headers):
    created = client.post("/invoices", json=INVOICE).json()
    missing = client.get(f"/invoices/{MISSING_ID}", headers=other_headers)

    foreign = client.get(f"/invoices/{created['id']}", headers=other_headers)
    assert foreign.status_code == 404
    assert foreign.json() == missing.json()


def test_missing_invoice_is_not_found(client):
    response = client.get(f"/invoices/{MISSING_ID}")
    assert response.status_code == 404


def test_single_invoice_requires_authentication(anonymous_client):
    response = anonymous_client.get(f"/invoices/{MISSING_ID}")
    assert response.status_code == 401


def test_malformed_invoice_id_is_rejected(client):
    response = client.get("/invoices/nope")
    assert response.status_code == 422


def test_category_is_saved(client):
    response = client.post("/invoices", json=INVOICE | {"category": "software"})
    assert response.json()["category"] == "software"


def test_category_is_optional(client):
    response = client.post("/invoices", json=INVOICE)
    assert response.json()["category"] is None


def test_unknown_category_is_rejected(client):
    response = client.post("/invoices", json=INVOICE | {"category": "snacks"})
    assert response.status_code == 422


def test_currency_is_saved_in_upper_case(client):
    response = client.post("/invoices", json=INVOICE | {"currency": "usd"})
    assert response.json()["currency"] == "USD"


@pytest.mark.parametrize("changes", [{"total": "11.00"}, {"currency": "U5D"}, {"tax": "-2.00", "total": "8.00"}])
def test_invalid_invoice_is_rejected(client, changes):
    response = client.post("/invoices", json=INVOICE | changes)
    assert response.status_code == 422
