import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page">
      <h1>404</h1>
      <p>That page doesn't exist.</p>
      <Link to="/">← Back to home</Link>
    </main>
  );
}
