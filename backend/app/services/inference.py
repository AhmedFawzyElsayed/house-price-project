import logging
from pathlib import Path

import joblib
import pandas as pd

from app.core.config import settings

logger = logging.getLogger(__name__)


class ModelService:

    def __init__(self) -> None:
        self._model = None

    def load(self) -> None:
        model_path = Path(settings.model_path)
        if not model_path.exists():
            raise FileNotFoundError(
                f"Model file not found at '{model_path}'. Run the notebook "
                "(Phase 2) and copy house_price.pkl into backend/models/."
            )
        logger.info("Loading model from %s", model_path)
        self._model = joblib.load(model_path)
        logger.info("Model loaded successfully")

    def unload(self) -> None:
        self._model = None

    @property
    def is_ready(self) -> bool:
        return self._model is not None

    def predict(self, X: pd.DataFrame) -> float:
        if self._model is None:
            raise RuntimeError("Model is not loaded")
        prediction = self._model.predict(X)
        return float(prediction[0])


model_service = ModelService()
