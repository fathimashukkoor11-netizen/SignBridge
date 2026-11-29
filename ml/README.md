# ml/ : future machine-learning code

The web app never imports model code directly. It only calls
`BaseRecognizer.recognize()` in `backend/services/recognizer.py`.

To add the real model (Phases 2 and 3):

1. Write a class here (see `future_model_integration.py`) that reads one camera
   frame, extracts the 21 MediaPipe hand landmarks, and predicts the gesture.
2. Return a `RecognitionResult` with `mode="model"`, `is_demo=False` and a real
   `confidence` between 0 and 1.
3. Register it in `get_recognizer()` and set `RECOGNITION_MODE=model` in `.env`.

The routes, the frontend and the history do not need to change.
