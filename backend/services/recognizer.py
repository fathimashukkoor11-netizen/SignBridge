"""Gesture recognition service.

The rest of the app only talks to the BaseRecognizer interface:

    recognizer.recognize(frame=None)  ->  RecognitionResult

Today the only implementation is DemoRecognizer. When the real model is ready
(Phases 2 and 3), you write a new class with the same method and register it in
get_recognizer(). The routes and the frontend do not change.
"""
import random
from abc import ABC, abstractmethod
from dataclasses import dataclass, asdict
from typing import Optional


@dataclass
class RecognitionResult:
    text: str
    confidence: Optional[float]  # 0 to 1, or None when no real model produced the result
    mode: str                    # "demo" or "model"
    is_demo: bool                # True means the text is sample data, NOT a real recognition

    def to_dict(self):
        return asdict(self)


class BaseRecognizer(ABC):
    mode = "base"

    @abstractmethod
    def recognize(self, frame=None) -> RecognitionResult:
        """Look at one camera frame and return the recognised gesture."""


class DemoRecognizer(BaseRecognizer):
    """Returns a sample phrase. It does NOT look at the frame.

    This exists only so the interface, translation, speech and history can be
    built and tested before the ISL model exists. Results are always flagged
    is_demo=True and have no confidence value, because nothing was recognised.
    """
    mode = "demo"

    # Every phrase here also exists in the translator's sample dictionary.
    SAMPLE_PHRASES = [
        "Hello", "Thank you", "Please", "Yes", "No", "Help",
        "Water", "Good morning", "Sorry", "How are you",
    ]

    def recognize(self, frame=None) -> RecognitionResult:
        return RecognitionResult(
            text=random.choice(self.SAMPLE_PHRASES),
            confidence=None,
            mode=self.mode,
            is_demo=True,
        )


def get_recognizer(mode):
    """Choose the recognizer from the RECOGNITION_MODE setting."""
    if mode == "demo":
        return DemoRecognizer()
    # Phase 3 will add:  if mode == "model": return MediaPipeRecognizer(...)
    raise ValueError(
        f"RECOGNITION_MODE '{mode}' is not available yet. Use 'demo' until the ISL model is added."
    )
