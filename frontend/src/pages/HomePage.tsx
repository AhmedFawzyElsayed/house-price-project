import PredictionForm from "../components/PredictionForm";
import PageFrame from "../components/PageFrame";

export default function HomePage() {
  return (
    <main className="page">
      <h1>House Price Predictor</h1>
      <p>Enter the property details below to get an estimated price.</p>
      <PageFrame status="awaiting input">
        <PredictionForm />
      </PageFrame>
    </main>
  );
}
