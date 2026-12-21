from datetime import date
from decimal import Decimal

from app.invoices.schemas import InvoiceCreate

DEMO_EMAIL_ENV = "AI_ACCOUNTANT_DEMO_EMAIL"
DEMO_PASSWORD_ENV = "AI_ACCOUNTANT_DEMO_PASSWORD"
DEMO_PASSWORD_MIN_LENGTH = 12

MISSING_SETTINGS_MESSAGE = f"Set {DEMO_EMAIL_ENV} and {DEMO_PASSWORD_ENV}"
SHORT_PASSWORD_MESSAGE = f"Demo password must be at least {DEMO_PASSWORD_MIN_LENGTH} characters"

# Invented suppliers and amounts. InvoiceCreate applies the same checks as the API.
DEMO_INVOICES = (
    InvoiceCreate(
        supplier="Northwind Office Supplies (Demo)",
        invoice_number="DEMO-001",
        issue_date=date(2026, 9, 14),
        currency="USD",
        subtotal=Decimal("240.00"),
        tax=Decimal("19.20"),
        total=Decimal("259.20"),
        category="office_supplies",
    ),
    InvoiceCreate(
        supplier="Cloudline Hosting (Demo)",
        invoice_number="DEMO-002",
        issue_date=date(2026, 10, 1),
        currency="USD",
        subtotal=Decimal("89.99"),
        tax=Decimal("0.00"),
        total=Decimal("89.99"),
        category="cloud_hosting",
    ),
    InvoiceCreate(
        supplier="Berliner Druckhaus (Demo)",
        invoice_number="DEMO-003",
        issue_date=date(2026, 10, 20),
        currency="EUR",
        subtotal=Decimal("500.00"),
        tax=Decimal("95.00"),
        total=Decimal("595.00"),
        category="marketing",
    ),
    InvoiceCreate(
        supplier="Harbor Logistics (Demo)",
        invoice_number="DEMO-004",
        issue_date=date(2026, 11, 5),
        currency="USD",
        subtotal=Decimal("1320.50"),
        tax=Decimal("105.64"),
        total=Decimal("1426.14"),
        category="shipping",
    ),
    InvoiceCreate(
        supplier="Atelier Lumen Design (Demo)",
        invoice_number="DEMO-005",
        issue_date=date(2026, 11, 18),
        currency="EUR",
        subtotal=Decimal("780.00"),
        tax=Decimal("156.00"),
        total=Decimal("936.00"),
        category="professional_services",
    ),
    InvoiceCreate(
        supplier="Cloudline Hosting (Demo)",
        invoice_number="DEMO-006",
        issue_date=date(2026, 12, 1),
        currency="USD",
        subtotal=Decimal("89.99"),
        tax=Decimal("0.00"),
        total=Decimal("89.99"),
        category="cloud_hosting",
    ),
)
