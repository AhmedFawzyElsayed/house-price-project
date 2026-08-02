import pandas as pd

from app.schemas.prediction import PredictionRequest

# Must exactly match the feature columns the model's ColumnTransformer was fit on
# (see notebooks/house_price_model.ipynb, section 2.4)
NUMERIC_FEATURES = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
TARGET_ENCODED_FEATURES = ["location"]
ONEHOT_FEATURES = ["Furnishing", "Transaction", "Ownership", "facing"]


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """Build the exact one-row DataFrame the trained Pipeline expects.

    The exported model is a full scikit-learn Pipeline (preprocessing +
    regressor), so no manual scaling/encoding happens here — we only need to
    get the column names and raw values right; the pipeline does the rest.
    TargetEncoder falls back to the global mean for any location it didn't
    see during training, so no manual "unknown -> other" bucketing is needed.
    """
    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "bathroom": payload.bathroom,
        "balcony": payload.balcony,
        "location": payload.location.strip(),
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }

    return pd.DataFrame([row], columns=NUMERIC_FEATURES + TARGET_ENCODED_FEATURES + ONEHOT_FEATURES)
