import { useEffect, useState } from "react";
import ErrorBoundary from "../errorboundary.jsx";

function RenderCrashBox({ shouldCrash }) {
  const arr=null
    if (shouldCrash) {
    // This is caught by ErrorBoundary because it's during render. [web:75]
    throw new Error("Render crash: thrown during render()");
    return <>
            the array length {
                arr.length
            }
        </>
  }
  return (
    <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
      <strong>RenderCrashBox</strong>
      <p style={{ margin: "8px 0" }}>This component is stable right now.</p>
    </div>
  );
}

function EventHandlerCrashBox() {
  const [msg, setMsg] = useState("Click the button to throw inside onClick.");

  const handleClick = () => {
    // Error boundaries do NOT catch errors in event handlers. [web:75][web:102]
    throw new Error("Event handler crash: thrown inside onClick()");
  };

  return (
    <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
      <strong>EventHandlerCrashBox</strong>
      <p style={{ margin: "8px 0" }}>{msg}</p>
      <button onClick={handleClick}>Throw in onClick (NOT caught)</button>
      <button
        style={{ marginLeft: 8 }}
        onClick={() => {
          try {
            handleClick();
          } catch (e) {
            alert(`Handled locally with try/catch: ${e.message}`);
          }
        }}
      >
        Throw but handle with try/catch
      </button>
    </div>
  );
}

function TimeoutCrashBox() {
  const [status, setStatus] = useState("Press button to schedule a crash in setTimeout.");

  const scheduleCrash = () => {
    setStatus("Crash scheduled in 500ms (check console).");
    // Async errors are NOT caught by error boundaries. [web:75]
    setTimeout(() => {
      throw new Error("Async crash: thrown inside setTimeout()");
    }, 500);
  };

  // Optional: show how to catch global unhandled errors (demo only)
  useEffect(() => {
    const onError = (event) => {
      alert(`Window error captured (demo): ${event.message}`);
    };
    window.addEventListener("error", onError);
    return () => window.removeEventListener("error", onError);
  }, []);

  return (
    <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
      <strong>TimeoutCrashBox</strong>
      <p style={{ margin: "8px 0" }}>{status}</p>
      <button onClick={scheduleCrash}>Schedule async throw (NOT caught)</button>
    </div>
  );
}

export default function ErrorBoundaryDemo() {
  const [shouldCrash, setShouldCrash] = useState(false);

  return (
    <div>
      <h3>Error Boundary</h3>
      <p style={{ maxWidth: 900 }}>
        Error Boundaries catch errors during rendering/lifecycle/constructors of child components and
        render a fallback UI instead of crashing the whole app. 
        {/* [web:75] */}
      </p>

      <section style={{ marginTop: 16 }}>
        <h4>Case A (Caught): render-time crash</h4>
        <p style={{ maxWidth: 900 }}>
          Toggle crash to throw during render; the boundary will show fallback UI. 
          {/* [web:75] */}
        </p>

        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <button onClick={() => setShouldCrash((v) => !v)}>
            Toggle crash for RenderCrashBox Component (current: {String(shouldCrash)})
          </button>
          <small>Wrapping this Component to isolate failures.</small>
        </div>

        <ErrorBoundary>
          <RenderCrashBox shouldCrash={shouldCrash} />
        </ErrorBoundary>
        <hr/>
      </section>

      <section style={{ marginTop: 24 }}>
        <h4>Case B (Not caught): event handler crash</h4>
        <p style={{ maxWidth: 900 }}>
          Boundary will not catch errors in event handlers; handle them in the handler using
          try/catch. 
          {/* [web:75][web:102] */}
        </p>
        <ErrorBoundary>
            <EventHandlerCrashBox />
        </ErrorBoundary>
        <hr/>
      </section>

      <section style={{ marginTop: 24 }}>
        <h4>Case C (Not caught): async crash (setTimeout)</h4>
        <p style={{ maxWidth: 900 }}>
          Boundary will not catch errors thrown asynchronously; this demo also shows a window-level
          listener (debug/demo only). 
          {/* [web:75] */}
        </p>
        <ErrorBoundary>
            <TimeoutCrashBox />
        </ErrorBoundary>
      </section>
    </div>
  );
}
