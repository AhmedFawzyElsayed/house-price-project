# House Price Prediction — End-to-End ML Web App

A machine learning project that predicts house prices from property details. It has three
parts: a Jupyter notebook that cleans the data and trains the model, a FastAPI backend
that serves predictions, and a React frontend where a user fills out a form and gets a
price estimate.

## Overview

```
User fills out the form (React)
        |  POST /predict
        v
FastAPI loads house_price.pkl at startup
        |  builds a row of data -> pipeline.predict()
        v
Predicted price sent back and shown on the result page
```

## Architecture

```
Browser (React)  --request-->  FastAPI backend  --load-->  house_price.pkl
                 <--response--  (/health /predict)  <--predict--  (sklearn pipeline)

house_price.pkl is trained and exported by notebooks/house_price_model.ipynb
```

## Tech stack

| Layer      | Tech |
|------------|------|
| Modeling   | Python, pandas, scikit-learn, matplotlib/seaborn, Jupyter |
| Backend    | FastAPI, Pydantic, Uvicorn, joblib |
| Frontend   | React, TypeScript, Vite, React Router |
| Other      | Docker (backend) |

## Project structure

```
house-price-project/
├── notebooks/
│   ├── house_price_model.ipynb   # cleaning, EDA, training, evaluation, export
│   └── data/
│       └── house_prices.csv      # dataset, download separately (see Phase 1)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, loads model at startup
│   │   ├── api/routes/prediction.py   # GET /health, POST /predict
│   │   ├── core/config.py             # settings from .env
│   │   ├── schemas/prediction.py      # request/response models
│   │   ├── services/preprocessing.py  # builds the row of data for the model
│   │   └── services/inference.py      # loads the pkl and runs predict
│   ├── models/
│   │   ├── house_price.pkl
│   │   └── locations.json
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/predictionClient.ts
│   │   ├── components/
│   │   ├── pages/
│   │   └── types/prediction.ts
│   ├── public/locations.json
│   └── .env.example
├── docs/
├── .gitignore
└── README.md
```

## Phase 1 — Dataset

Dataset: **House Price** by Juhi Bhojani — https://www.kaggle.com/datasets/juhibhojani/house-price
(~187,000 property listings from India).

**Manual download:** get the CSV from the Kaggle page and place it at
`notebooks/data/house_prices.csv`.

**Or with the Kaggle CLI:**
```bash
pip install kaggle
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

## Backend setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # Windows: copy .env.example .env

uvicorn app.main:app --reload
# docs: http://localhost:8000/docs
```

Run tests:
```bash
pytest
```

Note: the `.pkl` file only loads correctly with the same scikit-learn/pandas/joblib
versions it was trained with. If you retrain the model, update the versions in
`requirements.txt` to match.

### Backend `.env`

| Variable | Default | Description |
|---|---|---|
| `MODEL_PATH` | `models/house_price.pkl` | path to the trained model |
| `LOCATIONS_PATH` | `models/locations.json` | list of known locations |
| `CORS_ORIGINS_RAW` | `http://localhost:5173` | allowed frontend origin |
| `LOG_LEVEL` | `INFO` | logging level |

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env             # Windows: copy .env.example .env

npm run dev
# app: http://localhost:5173
```

### Frontend `.env`

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | backend URL |

## API reference

### `GET /health`
```bash
curl http://localhost:8000/health
```
```json
{ "status": "ok" }
```

### `POST /predict`
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
        "location": "bangalore",
        "carpet_area_sqft": 1200,
        "floor_num": 3,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Semi-Furnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East"
      }'
```
```json
{ "predicted_price": 7936517.43 }
```

Location values are lowercase city names from the dataset (see
`backend/models/locations.json` for the full list).

## Model metrics

80/20 train/test split, `random_state=42`, trained on the full 187,531-row dataset.

| Model | MAE (₹) | RMSE (₹) | R² |
|---|---|---|---|
| LinearRegression | 4,496,790 | 7,107,289 | 0.715 |
| RandomForestRegressor (winner) | 1,189,496 | 3,491,971 | 0.931 |

RandomForest performed better on all three metrics, so we used it as the final model.
It makes sense because price depends on things that interact in non-linear ways (like how
much a bathroom adds to price being different in different cities), and a tree-based model
handles that better than a plain linear regression.

We limited the RandomForest to `max_depth=18, min_samples_leaf=20` instead of using
default settings. Without that, the exported model file was almost 500MB, which is over
GitHub's upload limit. With the limit set, it's about 30MB and the accuracy barely changes
(R² only drops from 0.940 to 0.931).

**5-fold cross-validation R²:** `[0.932, 0.926, 0.899, 0.925, 0.927]`, mean 0.922.

Early on our CV scores were all over the place (one fold scored basically 0). We looked
into it and found two problems: the raw CSV data is grouped by city instead of shuffled,
so `KFold` needs `shuffle=True` or some folds get unbalanced city groups. Also, `location`
has some cities with only 30-90 listings, so grouping them into an "other" category with
one-hot encoding wasn't a good approach — we switched to `TargetEncoder` instead, which
handles small/uneven categories better.

We also manually tested a few properties from the test set against their real prices and
the predictions were reasonably close (within about 10% for most, worse for very
small/rare cities like Rajahmundry which only has 90 listings in the whole dataset).

## Team members

* [Ahmed Fawzy Elsayed Elsayed](https://github.com/AhmedFawzyElsayed)
* [Hatem Fawzy Elsayed Elsayed](https://github.com/hatemfawzy28sharkasy-source)
* [Ahmed Kamal Ahmed Mohamed Kamel](https://github.com/ahmedkamalmalatawy-dev)
* [Ibrahim Hussein Abdel Mohsen](https://github.com/EbrahimHusseinAbdelMohsen)


## Screenshots

![Valuation form](docs/screenshot-form.png)
![Valuation result](docs/screenshot-result.png)

## Running it locally

```bash
git clone https://github.com/AhmedFawzyElsayed/house-price-project.git
cd house-price-project
# follow Backend setup and Frontend setup above, in two separate terminals
```
