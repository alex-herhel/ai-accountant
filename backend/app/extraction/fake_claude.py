"""Answers the SDK's real HTTP requests in tests, so that no test reaches the network."""

import json

import anthropic
import httpx2

FIELDS = {
    "supplier": "Synthetic Supplies",
    "invoice_number": "S-100",
    "issue_date": "2026-11-05",
    "currency": "EUR",
    "subtotal": "1000.00",
    "tax": "190.00",
    "total": "1190.00",
}
# The model's category guess; kept apart from FIELDS, which are the invoice fields.
CATEGORY_GUESS = {"category": "office_supplies", "category_confidence": 0.7}
ERROR_BODY = {"type": "error", "error": {"type": "synthetic", "message": "synthetic"}}


class FakeClaude:
    def __init__(self):
        self.requests = []
        self.status = 200
        self.stop_reason = "end_turn"
        self.connection_error = None
        self.answer()

    def answer(self, ambiguous_fields=(), **changes):
        fields = FIELDS | CATEGORY_GUESS | changes | {"ambiguous_fields": list(ambiguous_fields)}
        self.text = json.dumps(fields)

    def create_client(self):
        transport = httpx2.MockTransport(self.respond)
        http_client = httpx2.Client(transport=transport)
        return anthropic.Anthropic(api_key="test", max_retries=0, http_client=http_client)

    def respond(self, request):
        body = json.loads(request.content)
        self.requests.append(body)

        if self.connection_error:
            raise self.connection_error
        if self.status != 200:
            return httpx2.Response(self.status, json=ERROR_BODY)

        message = self.build_message()
        return httpx2.Response(200, json=message)

    def build_message(self):
        return {
            "id": "msg_test",
            "type": "message",
            "role": "assistant",
            "model": "claude-haiku-5-5",
            "content": [
                {"type": "thinking", "thinking": "", "signature": "synthetic"},
                {"type": "text", "text": self.text},
            ],
            "stop_reason": self.stop_reason,
            "stop_sequence": None,
            "usage": {"input_tokens": 2000, "output_tokens": 150},
        }
