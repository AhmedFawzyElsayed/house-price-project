# House Price Prediction — End-to-End ML Web App

An end-to-end machine learning product for estimating property prices from listing
details. A Jupyter notebook cleans real-world, messy property-listing data and trains a
regression model; a FastAPI backend serves it; a React + TypeScript frontend lets a user
enter property details and get an instant valuation.

**Live components:**
- 📓 Data cleaning, EDA, and model training — `notebooks/house_price_model.ipynb`
- ⚙️ Prediction API — `backend/` (FastAPI)
- 🖥️ Web UI — `frontend/` (React + TypeScript + Vite)

## Overview

```
User fills out a form (React)
        │  POST /predict
        ▼
FastAPI backend loads house_price.pkl once at startup
        │  builds a 1-row DataFrame → pipeline.predict()
        ▼
Predicted price returned as JSON → shown on the result page
```

## Architecture

```
┌─────────────┐        HTTPS/JSON        ┌────────────────────┐       joblib.load()        ┌──────────────────────┐
│   Browser    │ ───────────────────────▶ │   FastAPI backend   │ ───────────────────────────▶ │   house_price.pkl     │
│ React + Vite │ ◀─────────────────────── │   /health /predict  │ ◀─────────────────────────── │  (sklearn Pipeline)   │
└─────────────┘      predicted_price      └────────────────────┘         predict()           └──────────────────────┘
                                                     ▲
                                                     │ trained & exported by
                                                     │
                                          ┌────────────────────────┐
                                          │ notebooks/               │
                                          │ house_price_model.ipynb  │
                                          └────────────────────────┘
```

## Tech stack

| Layer      | Tech |
|------------|------|
| Modeling   | Python, pandas, scikit-learn, matplotlib/seaborn, Jupyter |
| Backend    | FastAPI, Pydantic v2, Uvicorn, joblib |
| Frontend   | React 18, TypeScript, Vite, React Router |
| Packaging  | Docker (backend) |

## Project structure

```
house-price-project/
├── notebooks/
│   ├── house_price_model.ipynb   # cleaning, EDA, training, evaluation, export
│   └── data/
│       └── house_prices.csv      # dataset (download separately — see Phase 1)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, lifespan model loading
│   │   ├── api/routes/prediction.py   # GET /health, POST /predict
│   │   ├── core/config.py             # settings from .env
│   │   ├── schemas/prediction.py      # PredictionRequest / PredictionResponse
│   │   ├── services/preprocessing.py  # request -> one-row DataFrame
│   │   ├── services/inference.py      # loads .pkl, runs predict
│   │   └── utils/logging_config.py
│   ├── models/
│   │   ├── house_price.pkl       # trained pipeline, copied from the notebook
│   │   └── locations.json        # allowed locations, for the frontend dropdown
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/predictionClient.ts
│   │   ├── components/{PageFrame,PredictionForm}.tsx
│   │   ├── pages/{HomePage,ResultPage,NotFoundPage}.tsx
│   │   ├── types/prediction.ts
│   │   └── App.tsx
│   ├── public/locations.json
│   └── .env.example
├── docs/                          # screenshots referenced below
├── .gitignore
└── README.md
```

## Phase 1 — Dataset

Dataset: **House Price** by Juhi Bhojani — https://www.kaggle.com/datasets/juhibhojani/house-price
(~187,000 rows of scraped Indian property listings).

**Option A — manual:** download from the Kaggle page, unzip, and place the CSV at
`notebooks/data/house_prices.csv`.

**Option B — Kaggle CLI:**
```bash
pip install kaggle
# Get your API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in ~/.kaggle/ (or C:\Users\<you>\.kaggle\ on Windows)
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
# API docs: http://localhost:8000/docs
```

Run tests:
```bash
pytest
```

> **Version pinning matters.** The exported `house_price.pkl` only loads reliably with the
> exact `pandas` / `scikit-learn` / `joblib` versions used to train it. If you retrain the
> model, update `backend/requirements.txt` to match the versions printed at the end of the
> notebook (section 2.6) and reinstall in your backend virtual environment.

### Backend environment variables (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `MODEL_PATH` | `models/house_price.pkl` | Path to the trained pipeline |
| `LOCATIONS_PATH` | `models/locations.json` | Path to the allowed-locations list |
| `CORS_ORIGINS_RAW` | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `LOG_LEVEL` | `INFO` | Logging level |

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env             # Windows: copy .env.example .env

npm run dev
# App: http://localhost:5173
```

Build for production:
```bash
npm run build
```

### Frontend environment variables (`frontend/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |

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

> **Note on `location` and `facing` values:** this dataset's `location` values are
> lowercase city names (`"bangalore"`, `"new-delhi"`, `"kolkata"` — see
> `backend/models/locations.json` for the full list), not neighborhood-style strings.
> `facing` values are also inconsistently formatted in the source data (e.g.
> `"North - East"` with spaces, `"South -West"` without) — the frontend dropdown options
> are set to match the training data exactly; if you retrain on different data, re-check
> these values match.

## Model metrics

Trained on `notebooks/house_price_model.ipynb`, 80/20 train/test split, `random_state=42`,
on the real 187,531-row Kaggle dataset.

| Model | MAE (₹) | RMSE (₹) | R² |
|---|---|---|---|
| LinearRegression | 4,496,790 | 7,107,289 | 0.715 |
| RandomForestRegressor (**winner**) | 1,189,496 | 3,491,971 | 0.931 |

**Winning model: RandomForestRegressor.** It roughly halves mean absolute error compared
to the linear baseline (₹11.9L vs ₹45.0L) and explains substantially more variance in
price (R² 0.931 vs 0.715) — expected, since price depends on non-linear interactions
between features (e.g. the value of an extra bathroom differs by city and price tier) that
a tree ensemble captures far better than a linear model.

`RandomForestRegressor` is configured with `max_depth=18, min_samples_leaf=20` rather than
scikit-learn's unconstrained defaults. An uncapped forest on this dataset (150K+ training
rows) grows enormous trees — the exported model came out to **~480MB**, well over GitHub's
100MB hard limit. Capping tree depth and leaf size shrinks it to **~31.5MB** for a real but
small cost (R² 0.940 → 0.931 on the held-out test set).

The full model comparison, EDA plots, and predicted-vs-actual scatter plot are in the
notebook itself.

**5-fold cross-validation (RandomForestRegressor):** R² = `[0.932, 0.926, 0.899, 0.925,
0.927]`, mean **0.922**, std **0.012** — stable across folds.

This was not the case in an earlier iteration, which showed wild fold-to-fold variance
(mean 0.565, std 0.307, with one fold as low as R² ≈ 0.001). Two real bugs caused it, both
now fixed:

1. **Unshuffled cross-validation.** The raw CSV is grouped by city in large contiguous
   blocks (only 85 city changes across 187,531 rows), and `cross_val_score`'s default
   `KFold` does not shuffle. Each fold was effectively getting a non-representative slice
   of cities rather than a random mix. Fixed by passing an explicit
   `KFold(n_splits=5, shuffle=True, random_state=42)`.
2. **Location encoding.** `location` turned out to be low-cardinality (~81 cities, not the
   "thousands of values" a typical scraped dataset has) but heavily imbalanced — a handful
   of cities account for most listings, several have as few as 30. One-hot encoding with a
   manual "top-N → other" bucket handled rare cities poorly. Switched to
   `sklearn.preprocessing.TargetEncoder`, which cross-fits internally and degrades much
   more gracefully on small, uneven categories.

## Manual validation against real listings

Beyond the automated metrics above, the running app was manually tested against 6 real
listings sampled directly from `X_test` (guaranteed not seen during training):

| Location | Actual | Predicted | Error |
|---|---|---|---|
| rajahmundry | ₹32.0 Lac | ₹48.4 Lac | +51.3% |
| jaipur | ₹55.0 Lac | ₹47.5 Lac | −13.6% |
| visakhapatnam | ₹84.0 Lac | ₹81.7 Lac | −2.7% |
| new-delhi | ₹1.56 Cr | ₹1.57 Cr | +0.6% |
| new-delhi | ₹2.45 Cr | ₹2.18 Cr | −11.0% |
| new-delhi | ₹4.35 Cr | ₹4.31 Cr | −0.9% |

Mean absolute error across these six (~₹9.7L) is consistent with the model's overall
test-set MAE (₹11.9L) — a good sign the held-out metric reflects real-world behavior, not
an artifact of the train/test split.

**Known limitation:** the one outlier (rajahmundry, +51%) corresponds to a city with only
90 total listings in the dataset (vs. 27,599 for new-delhi). The model has too little data
to learn thin-market cities' true price level confidently, so prediction reliability is
lower for underrepresented locations. This is a structural limitation of the source data
rather than a bug — surfaced here rather than hidden, since it's a legitimate boundary on
what the model can be trusted to do.

## Team Members

- Ahmed Fawzy Elsayed Elsayed
- Hatem Fawzy  Elsayed Elsayed
- Ahmed Kamal Mohamed Kamel

## Screenshots

![Valuation form](docs/screenshot-form.png)
![Valuation result](docs/screenshot-result.png)

_(See "How to add screenshots" below if these aren't showing yet.)_

## Verifying like a stranger

```bash
git clone <your-repo-url>
cd house-price-project
# follow "Backend setup" and "Frontend setup" above, in two terminals
```

## Deliverables checklist

- [x] `notebooks/house_price_model.ipynb` — runs top-to-bottom without errors, with EDA
      plots, cleaning, 2 models compared, test metrics, and model export
- [x] `backend/` — FastAPI app with `/health` + `/predict`, `.env.example`, pinned
      `requirements.txt`, passing `pytest`
- [x] `frontend/` — React form → result page, `.env.example`
- [x] `backend/models/house_price.pkl` — served by the backend, produced by the notebook
- [x] This README
- [x] `.gitignore` excludes `node_modules`, `.venv`, `.env`, and the raw dataset CSV
- [x] End-to-end demo verified against the real Kaggle dataset
