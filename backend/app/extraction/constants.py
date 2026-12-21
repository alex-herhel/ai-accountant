EXTRACTION_MAX_TOKENS = 8000
EXTRACTION_EFFORT = "low"
EXTRACTION_TIMEOUT_SECONDS = 60.0
EXTRACTION_MAX_RETRIES = 1
# Any other stop reason means a refusal or an answer cut off at the token limit.
COMPLETE_STOP_REASON = "end_turn"

MODEL_ID_MAX_LENGTH = 100

# The model rates its own guess; it may not exceed what an earlier choice of the user gets.
MODEL_MAX_CONFIDENCE = 0.9
MIN_CONFIDENCE = 0.0
CONFIDENCE_PRECISION = 2

MISSING_ISSUE = "missing"
AMBIGUOUS_ISSUE = "ambiguous"
INVALID_ISSUE = "invalid"

NOT_CONFIGURED_MESSAGE = "Extraction is not configured: AI_ACCOUNTANT_ANTHROPIC_API_KEY is not set"
UNAVAILABLE_MESSAGE = "The AI service is temporarily unavailable. Try again later."
REJECTED_MESSAGE = "The AI service rejected the request. See the API log for details."
UNUSABLE_RESULT_MESSAGE = "The AI service returned no usable result for this document"
EXTRACTION_NOT_FOUND_MESSAGE = "This document has not been extracted yet"
