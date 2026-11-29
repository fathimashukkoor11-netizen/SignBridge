"""Blueprint for the real recognizer (not used yet).

This file documents the shape of the future model class. Nothing imports it
today, so it cannot affect the running app. It will be completed in Phases 2-3.
"""
from backend.services.recognizer import BaseRecognizer, RecognitionResult


class MediaPipeRecognizer(BaseRecognizer):
    mode = "model"

    def __init__(self, model_path):
        # Phase 3: load the trained scikit-learn model from model_path here.
        self.model_path = model_path

    def recognize(self, frame=None) -> RecognitionResult:
        # Phase 2: 1) decode the frame  2) run MediaPipe Hands  3) normalise the 21 landmarks
        # Phase 3: 4) predict the gesture and its probability with the trained model
        raise NotImplementedError("The ISL model is not implemented yet (Phases 2 and 3).")
