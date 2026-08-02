from typing import Optional

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    location: str = Field(..., description="Neighborhood/location name")
    carpet_area_sqft: float = Field(..., gt=0, description="Carpet area in square feet")
    floor_num: int = Field(..., ge=-1, description="Floor number (0 = ground, -1 = basement)")
    bathroom: int = Field(..., ge=0)
    balcony: int = Field(..., ge=0)
    furnishing: Optional[str] = Field(None, description='"Furnished" | "Semi-Furnished" | "Unfurnished"')
    transaction: Optional[str] = Field(None, description='"New Property" | "Resale"')
    ownership: Optional[str] = None
    facing: Optional[str] = None

    model_config = {
        "json_schema_extra": {
            "example": {
                "location": "bangalore",
                "carpet_area_sqft": 1200,
                "floor_num": 3,
                "bathroom": 2,
                "balcony": 1,
                "furnishing": "Semi-Furnished",
                "transaction": "Resale",
                "ownership": "Freehold",
                "facing": "East",
            }
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float


class HealthResponse(BaseModel):
    status: str = "ok"
