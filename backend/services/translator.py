"""Translation service (prototype).

It uses a small hand-written dictionary, works offline and needs no paid API.
Limitation: it only knows the phrases listed below. Any other text returns
found=False instead of a wrong or invented translation.

To upgrade later (Phase 6), keep the translate() method and change what happens
inside it, for example by calling a translation library or API.

Note: ask a native speaker to review the Malayalam, Hindi and Tamil entries
before your final submission.
"""
from dataclasses import dataclass, asdict
from typing import Optional

# English phrase (lowercase) -> {language code: translation}
SAMPLE_DICTIONARY = {
    "hello":        {"ml": "നമസ്കാരം", "hi": "नमस्ते", "ta": "வணக்கம்"},
    "thank you":    {"ml": "നന്ദി", "hi": "धन्यवाद", "ta": "நன்றி"},
    "please":       {"ml": "ദയവായി", "hi": "कृपया", "ta": "தயவுசெய்து"},
    "yes":          {"ml": "അതെ", "hi": "हाँ", "ta": "ஆம்"},
    "no":           {"ml": "ഇല്ല", "hi": "नहीं", "ta": "இல்லை"},
    "help":         {"ml": "സഹായം", "hi": "मदद", "ta": "உதவி"},
    "i need help":  {"ml": "എനിക്ക് സഹായം വേണം", "hi": "मुझे मदद चाहिए", "ta": "எனக்கு உதவி வேண்டும்"},
    "water":        {"ml": "വെള്ളം", "hi": "पानी", "ta": "தண்ணீர்"},
    "good morning": {"ml": "സുപ്രഭാതം", "hi": "सुप्रभात", "ta": "காலை வணக்கம்"},
    "good night":   {"ml": "ശുഭരാത്രി", "hi": "शुभ रात्रि", "ta": "இனிய இரவு"},
    "sorry":        {"ml": "ക്ഷമിക്കണം", "hi": "माफ़ कीजिए", "ta": "மன்னிக்கவும்"},
    "how are you":  {"ml": "സുഖമാണോ?", "hi": "आप कैसे हैं?", "ta": "நலமா?"},
    "welcome":      {"ml": "സ്വാഗതം", "hi": "स्वागत है", "ta": "வரவேற்கிறோம்"},
}


@dataclass
class TranslationResult:
    text: str                   # the original English text
    target: str                 # language code
    translated: Optional[str]   # None when the phrase is not in the dictionary
    found: bool
    source: str                 # which engine produced the result

    def to_dict(self):
        return asdict(self)


def _normalize(text):
    """'  Thank   you! ' -> 'thank you'  so small typing differences still match."""
    cleaned = " ".join(text.lower().split())
    return cleaned.strip(".!?, ")


class DictionaryTranslator:
    source = "sample-dictionary"

    def translate(self, text, target) -> TranslationResult:
        if target == "en":  # input is already English
            return TranslationResult(text, target, text, True, self.source)
        entry = SAMPLE_DICTIONARY.get(_normalize(text))
        translated = entry.get(target) if entry else None
        return TranslationResult(text, target, translated, translated is not None, self.source)
