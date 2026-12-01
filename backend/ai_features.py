"""Gemini summaries and lightweight sentiment/intent analysis."""

from backend.config import GEMINI_MODEL


def _generate(prompt: str, client=None) -> str:
    """Call the official Google Gen AI SDK, using environment credentials."""
    try:
        if client is None:
            from google import genai
            client = genai.Client()  # Reads GEMINI_API_KEY from the environment.
        result = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
        return result.text or "No response was returned."
    except Exception as error:
        raise RuntimeError(f"Gemini request failed: {error}") from error


def summarize_document(text: str, detail: str = "short", client=None) -> str:
    if not text.strip():
        raise ValueError("Document text cannot be empty")
    instructions = {"short": "Write a concise summary.", "detailed": "Write a detailed summary with the main ideas and supporting points.",
                    "sections": "Summarize the document section by section, using headings where possible."}
    if detail not in instructions:
        raise ValueError("detail must be short, detailed, or sections")
    return _generate(f"{instructions[detail]} Use only the document.\n\n{text}", client)


def analyze_sentiment(text: str, client=None) -> str:
    if not text.strip():
        raise ValueError("Text cannot be empty")
    return _generate(f"Classify the sentiment as positive, negative, or neutral. Reply with the label and one short reason.\n\n{text}", client)


def analyze_intent(text: str, client=None) -> str:
    if not text.strip():
        raise ValueError("Text cannot be empty")
    return _generate(f"Identify the main intent in this text (for example: question, information request, instruction, complaint). Reply with a short label and reason.\n\n{text}", client)
