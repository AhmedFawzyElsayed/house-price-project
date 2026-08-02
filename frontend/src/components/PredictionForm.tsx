import { useEffect, useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { predictPrice, fetchLocations, ApiError } from "../api/predictionClient";
import {
  FURNISHING_OPTIONS,
  TRANSACTION_OPTIONS,
  OWNERSHIP_OPTIONS,
  FACING_OPTIONS,
  PredictionRequest,
} from "../types/prediction";

const initialForm: PredictionRequest = {
  location: "",
  carpet_area_sqft: 1000,
  floor_num: 1,
  bathroom: 2,
  balcony: 1,
  furnishing: FURNISHING_OPTIONS[1],
  transaction: TRANSACTION_OPTIONS[1],
  ownership: OWNERSHIP_OPTIONS[0],
  facing: FACING_OPTIONS[0],
};

export default function PredictionForm() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<string[]>([]);
  const [form, setForm] = useState<PredictionRequest>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLocations().then(setLocations);
  }, []);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.location.trim()) next.location = "Please select or enter a location.";
    if (!form.carpet_area_sqft || form.carpet_area_sqft <= 0) {
      next.carpet_area_sqft = "Carpet area must be greater than 0.";
    }
    if (form.floor_num === undefined || form.floor_num < -1) {
      next.floor_num = "Floor must be -1 (basement) or higher.";
    }
    if (form.bathroom < 0) next.bathroom = "Bathrooms can't be negative.";
    if (form.balcony < 0) next.balcony = "Balconies can't be negative.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await predictPrice(form);
      navigate("/result", { state: { prediction: result.predicted_price, form } });
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof PredictionRequest>(key: K, value: PredictionRequest[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="prediction-form">
      <div className="field field--full">
        <label htmlFor="location">Location</label>
        {locations.length > 0 ? (
          <select
            id="location"
            value={form.location}
            onChange={(e) => updateField("location", e.target.value)}
          >
            <option value="">Select a location…</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="location"
            type="text"
            placeholder="e.g. bangalore"
            value={form.location}
            onChange={(e) => updateField("location", e.target.value)}
          />
        )}
        {errors.location && <span className="error">{errors.location}</span>}
      </div>

      <div className="field">
        <label htmlFor="carpet_area_sqft">
          Carpet area <span className="unit">(sqft)</span>
        </label>
        <input
          id="carpet_area_sqft"
          type="number"
          min={1}
          value={form.carpet_area_sqft}
          onChange={(e) => updateField("carpet_area_sqft", Number(e.target.value))}
        />
        {errors.carpet_area_sqft && <span className="error">{errors.carpet_area_sqft}</span>}
      </div>

      <div className="field">
        <label htmlFor="floor_num">Floor number</label>
        <input
          id="floor_num"
          type="number"
          min={-1}
          value={form.floor_num}
          onChange={(e) => updateField("floor_num", Number(e.target.value))}
        />
        {errors.floor_num && <span className="error">{errors.floor_num}</span>}
      </div>

      <div className="field">
        <label htmlFor="bathroom">Bathrooms</label>
        <input
          id="bathroom"
          type="number"
          min={0}
          value={form.bathroom}
          onChange={(e) => updateField("bathroom", Number(e.target.value))}
        />
        {errors.bathroom && <span className="error">{errors.bathroom}</span>}
      </div>

      <div className="field">
        <label htmlFor="balcony">Balconies</label>
        <input
          id="balcony"
          type="number"
          min={0}
          value={form.balcony}
          onChange={(e) => updateField("balcony", Number(e.target.value))}
        />
        {errors.balcony && <span className="error">{errors.balcony}</span>}
      </div>

      <div className="field">
        <label htmlFor="furnishing">Furnishing</label>
        <select
          id="furnishing"
          value={form.furnishing}
          onChange={(e) => updateField("furnishing", e.target.value)}
        >
          {FURNISHING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="transaction">Transaction type</label>
        <select
          id="transaction"
          value={form.transaction}
          onChange={(e) => updateField("transaction", e.target.value)}
        >
          {TRANSACTION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="ownership">Ownership</label>
        <select
          id="ownership"
          value={form.ownership}
          onChange={(e) => updateField("ownership", e.target.value)}
        >
          {OWNERSHIP_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="facing">Facing</label>
        <select id="facing" value={form.facing} onChange={(e) => updateField("facing", e.target.value)}>
          {FACING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {submitError && <p className="error submit-error">{submitError}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Calculating…" : "Get valuation"}
      </button>
    </form>
  );
}
