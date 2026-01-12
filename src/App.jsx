import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ErrorBoundaryDemo from "./pages/ErrorBoundaryDemo.jsx";
import XssDemo from "./pages/XssDemo.jsx";

export default function App() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <header style={{ marginBottom: 16 }}>
        <Link to="/" style={{ textDecoration: "none" }}>
          <h2 style={{ margin: 0 }}>UI Secure</h2>
        </Link>
        <nav style={{ marginTop: 8, display: "flex", gap: 12 }}>
          <Link to="/">Home</Link>
          <Link to="/error-boundary">Error Boundary</Link>
          <Link to="/xss">XSS</Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/error-boundary" element={<ErrorBoundaryDemo />} />
        <Route path="/xss" element={<XssDemo />} />
      </Routes>
    </div>
  );
}
