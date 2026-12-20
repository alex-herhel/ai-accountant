from fastapi import FastAPI

from app.auth.router import router as auth_router
from app.core.constants import API_TITLE, API_VERSION
from app.documents.router import router as documents_router
from app.extraction.router import router as extraction_router
from app.invoices.router import router as invoices_router

app = FastAPI(title=API_TITLE, version=API_VERSION)

app.include_router(auth_router)
app.include_router(invoices_router)
app.include_router(documents_router)
app.include_router(extraction_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
