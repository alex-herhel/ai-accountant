# Keywords in the supplier name, compared after normalization (no case, spaces or punctuation).
# The first matching keyword wins, so more specific keywords come first.
KEYWORD_RULES = (
    ("hosting", "cloud_hosting"),
    ("cloud", "cloud_hosting"),
    ("software", "software"),
    ("office", "office_supplies"),
    ("airline", "travel"),
    ("hotel", "travel"),
    ("logistics", "shipping"),
    ("shipping", "shipping"),
    ("courier", "shipping"),
    ("consulting", "professional_services"),
    ("legal", "professional_services"),
    ("design", "professional_services"),
    ("marketing", "marketing"),
    ("print", "marketing"),
    ("energy", "utilities"),
    ("telecom", "utilities"),
)

# The user's own earlier choice for the supplier is the strongest hint; a keyword is weaker.
HISTORY_CONFIDENCE = 0.95
RULE_CONFIDENCE = 0.85
NO_SUGGESTION_CONFIDENCE = 0.0
FALLBACK_CATEGORY = "other"

# Below this confidence the user has to choose the category before confirming.
REVIEW_THRESHOLD = 0.8

HISTORY_SOURCE = "history"
RULE_SOURCE = "rule"
MODEL_SOURCE = "model"
NO_SOURCE = "none"
