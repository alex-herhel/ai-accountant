from fastapi import APIRouter

from app.core.database import Database
from app.documents.dependencies import OwnDocument
from app.extraction import service
from app.extraction.schemas import ExtractionResponse

router = APIRouter()


@router.post("/documents/{document_id}/extraction", response_model=ExtractionResponse)
def create_extraction(document: OwnDocument, db: Database) -> ExtractionResponse:
    """Reads the invoice fields once. Repeated calls return the saved draft without a new paid request."""
    extraction = service.extract_once(document, db)
    return service.build_response(extraction, document.owner_id, db)


@router.get("/documents/{document_id}/extraction", response_model=ExtractionResponse)
def get_extraction(document: OwnDocument, db: Database) -> ExtractionResponse:
    extraction = service.get_extraction(document.id, db)
    return service.build_response(extraction, document.owner_id, db)
