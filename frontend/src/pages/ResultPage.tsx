import { Link, useLocation, Navigate } from "react-router-dom";
import { PredictionRequest } from "../types/prediction";
import PageFrame from "../components/PageFrame";

interface LocationState {
  prediction: number;
  form: PredictionRequest;
}

function formatIndianPrice(amount: number): string {
  if (amount >= 1e7) return `₹ ${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹ ${(amount / 1e5).toFixed(1)} Lac`;
  return `₹ ${amount.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!state) {
    return <Navigate to="/" replace />;
  }

  const { prediction, form } = state;

  return (
    <main className="page">
      <h1>Estimated Price</h1>
      <PageFrame status="Complete">
        <p className="predicted-price">{formatIndianPrice(prediction)}</p>

        <div className="summary">
          <h2>Property details</h2>
          <ul>
            <li>
              <strong>Location:</strong> {form.location}
            </li>
            <li>
              <strong>Carpet area:</strong> {form.carpet_area_sqft} sqft
            </li>
            <li>
              <strong>Floor:</strong> {form.floor_num}
            </li>
            <li>
              <strong>Bathrooms:</strong> {form.bathroom}
            </li>
            <li>
              <strong>Balconies:</strong> {form.balcony}
            </li>
            <li>
              <strong>Furnishing:</strong> {form.furnishing}
            </li>
            <li>
              <strong>Transaction:</strong> {form.transaction}
            </li>
          </ul>
        </div>
      </PageFrame>

      <Link to="/">← Predict another property</Link>
    </main>
  );
}
