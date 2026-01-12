import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <h3>Pick a demo</h3>
      <ul>
        <li>
          <Link to="/error-boundary">Feature 1: Error Boundaries + cases</Link>
        </li>
        <li>
          <Link to="/xss">Feature 2: XSS-safe preview (DOMPurify)</Link>
        </li>
      </ul>

      <p style={{ maxWidth: 800 }}>
        This app demonstrates (1) what React Error Boundaries catch vs don’t catch, and
        (2) what happens when you render user HTML unsafely vs safely.
      </p>
    </div>
  );
}
