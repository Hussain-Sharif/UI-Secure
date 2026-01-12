// import { useMemo, useState } from "react";
// import DOMPurify from "dompurify";

// const EXAMPLES = {
//   harmless: "<b>Hello</b> <i>world</i>!",
//   imgOnError: '<img src="x" onerror="alert(\'XSS\')" />',
//   scriptTag: "<script>alert('XSS via script tag')</script>",
//   linkJs: '<a href="javascript:alert(\'XSS link\')">click me</a>',
// };

// export default function XssDemo() {
//   const [value, setValue] = useState(EXAMPLES.harmless);

//   const sanitized = useMemo(() => {
//     // OWASP recommends sanitizing user HTML before using innerHTML. 
//     return DOMPurify.sanitize(value);
//   }, [value]);

//   return (
//     <div>
//       <h3>Cross-site scripting XSS Demo (DOMPurify)</h3>
//       <p style={{ maxWidth: 950 }}>
//         Rendering user-controlled HTML without sanitization can enable XSS; sanitize before using
//         innerHTML / dangerouslySetInnerHTML. 
//       </p>

//       <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
//         <p>Trying to get data from DB:</p>
//         <button style={{border:`${value===EXAMPLES.harmless?"green solid 2px":""}`}} onClick={() => setValue(EXAMPLES.harmless)}>Harmless</button>
//         <button style={{border:`${value===EXAMPLES.imgOnError?"red solid 2px":""}`}} onClick={() => setValue(EXAMPLES.imgOnError)}>img onerror</button>
//         <button style={{border:`${value===EXAMPLES.scriptTag?"red solid 2px":""}`}} onClick={() => setValue(EXAMPLES.scriptTag)}>script tag</button>
//         <button style={{border:`${value===EXAMPLES.linkJs?"red solid 2px":""}`}} onClick={() => setValue(EXAMPLES.linkJs)}>javascript: link</button>
//       </div>

//       <label style={{ display: "block", marginBottom: 6 }}>
//         User input (pretend this came from DB):
//       </label>
//       <textarea
//         value={value}
//         onChange={(e) => setValue(e.target.value)}
//         rows={5}
//         style={{ width: "100%", maxWidth: 900 }}
//       />

//       <div style={{ display: "grid", gap: 12, marginTop: 16, maxWidth: 900 }}>
        
//         {/* case:1 selection details */}
//         <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
//           <h4 style={{ marginTop: 0 }}>Case 1: Safe default (text rendering)</h4>
//           <p style={{ margin: "8px 0" }}>
//             React escapes text by default, so HTML is not executed; it’s displayed as text. 
//             <br/>
//             - So, many React apps are “safe by default” against XSS as long as you never force React to interpret strings as HTML
//           </p>
//           <div style={{ background: "#f9fafb", padding: 8, borderRadius: 6 }}>
//             {value}
//           </div>
//         </div>
        
//         {/* Case:2 details */}
//         <div style={{ padding: 12, border: "1px solid #f59e0b", borderRadius: 8 }}>
//           <h4 style={{ marginTop: 0 }}>Case 2: Unsafe HTML render (DON’T do this)</h4>
//           <p style={{ margin: "8px 0" }}>
//             This inserts raw HTML into the DOM; if attacker-controlled, it can become XSS. 
//             <br/> 
//             - General Way of doing the redering of markdown or any HTML directly inside the website's DOM 
//           </p>
//           <div
//             style={{ background: "#fff7ed", padding: 8, borderRadius: 6 }}
//             dangerouslySetInnerHTML={{ __html: value }}
//           />
//         </div>

//             {/* Case:3 details */}
//         <div style={{ padding: 12, border: "1px solid #22c55e", borderRadius: 8 }}>
//           <h4 style={{ marginTop: 0 }}>Case 3: Sanitized HTML render (recommended)</h4>
//           <p style={{ margin: "8px 0" }}>
//             Sanitize first, then insert. OWASP recommends sanitizing untrusted HTML before innerHTML
//             usage (DOMPurify is a common choice). 
//           </p>
//           <div
//             style={{ background: "#f0fdf4", padding: 8, borderRadius: 6 }}
//             dangerouslySetInnerHTML={{ __html: sanitized }}
//           />

//           <details style={{ marginTop: 10 }}>
//             <summary>See sanitized HTML string</summary>
//             <pre style={{ whiteSpace: "pre-wrap" }}>{sanitized}</pre>
//           </details>
//         </div>
//       </div>
//     </div>
//   );
// }


import { useMemo, useState } from "react";
import DOMPurify from "dompurify";

/**
 * XSS mental model:
 * - Source: where untrusted data comes from (DB/API/user input/URL params)
 * - Sink: where you put it (safe sinks like text rendering vs dangerous sinks like innerHTML)
 *
 * MDN shows a classic DOM XSS pattern: read from URL params and write into innerHTML. [web:127]
 * OWASP recommends sanitizing before innerHTML, and recommends DOMPurify. [web:83]
 */

const EXAMPLES = {
  harmless: "<b>Hello</b> <i>world</i>!",
  imgOnError: '<img src="x" onerror="alert(\'XSS via onerror\')" />',
  scriptTag: "<script>alert('XSS via script tag')</script>",
  linkJs: '<a href="javascript:alert(\'XSS via javascript: URL\')">click me</a>',
};

function getQueryParamUnsafe(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || "";
}

export default function XssDemo() {
  // Simulate "DB/API content" by choosing payloads OR typing in textarea.
  const [value, setValue] = useState(EXAMPLES.harmless);

  // Simulate "reflected XSS" source: URL parameter (?q=...)
  const [useUrlSource, setUseUrlSource] = useState(false);

  const urlValue = useMemo(() => getQueryParamUnsafe("q"), []);
  const effectiveValue = useUrlSource ? urlValue : value;

  const sanitized = useMemo(() => {
    // OWASP: sanitize untrusted HTML before innerHTML usage. [web:83]
    return DOMPurify.sanitize(effectiveValue);
  }, [effectiveValue]);

  const exampleUrl = useMemo(() => {
    const payload = encodeURIComponent(EXAMPLES.imgOnError);
    return `${window.location.origin}${window.location.pathname}?q=${payload}`;
  }, []);

  return (
    <div>
      <h3>XSS Demo (DOMPurify + URL Param case)</h3>

      <p style={{ maxWidth: 950 }}>
        XSS happens when attacker-controlled input is treated as code/markup by the browser. A common
        DOM XSS pattern is: read a URL param and write it into HTML (innerHTML). 
      </p>

      <section style={{ marginTop: 16 }}>
        <h4>Pick the “source” of input</h4>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={useUrlSource}
            onChange={(e) => setUseUrlSource(e.target.checked)}
          />
          Use URL param <code>?q=...</code> as input (reflected XSS simulation). 
        </label>

        {useUrlSource ? (
          <div style={{ marginTop: 10 }}>
            <p style={{ margin: "8px 0", maxWidth: 950 }}>
              Current URL param <code>q</code> value is being used as “attacker-controlled input”.
              This mirrors the MDN example style (URL param → HTML sink). 
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a href={exampleUrl}>Open URL with payload (img onerror)</a>
              <a href={`${window.location.origin}${window.location.pathname}`}>Clear query</a>
            </div>

            <p style={{ margin: "8px 0" }}>
              Current <code>q</code>:{" "}
              <code style={{ background: "#f3f4f6", padding: 4, borderRadius: 6 }}>
                {urlValue || "(empty)"}
              </code>
            </p>
          </div>
        ) : (
          <div style={{ marginTop: 10 }}>
            <p style={{ margin: "8px 0", maxWidth: 950 }}>
              The textarea represents “content fetched from DB/API” (comments, bios, CMS HTML, etc.)
              or submitted by users (stored XSS risk). 
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <button onClick={() => setValue(EXAMPLES.harmless)}>Harmless</button>
              <button onClick={() => setValue(EXAMPLES.imgOnError)}>img onerror</button>
              <button onClick={() => setValue(EXAMPLES.scriptTag)}>script tag</button>
              <button onClick={() => setValue(EXAMPLES.linkJs)}>javascript: link</button>
            </div>

            <label style={{ display: "block", marginBottom: 6 }}>
              Input content (pretend it came from DB/API):
            </label>
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={5}
              style={{ width: "100%", maxWidth: 900 }}
            />
          </div>
        )}
      </section>

      <hr/>

      <section style={{ marginTop: 18 }}>
        <h4>Safe sink vs dangerous sink</h4>

        <div style={{ display: "grid", gap: 12, marginTop: 10, maxWidth: 900 }}>
          {/* Case 1 */}
          <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
            <h4 style={{ marginTop: 0 }}>Case 1: Safe sink (React text rendering)</h4>
            <p style={{ margin: "8px 0" }}>
              Rendering a string with <code>{"{value}"}</code> displays it as text; React escapes it
              so it’s not treated as HTML/JS. 
            </p>
            <div style={{ background: "#f9fafb", padding: 8, borderRadius: 6 }}>
              {effectiveValue}
            </div>
          </div>

          {/* Case 2 */}
          <div style={{ padding: 12, border: "1px solid #f59e0b", borderRadius: 8 }}>
            <h4 style={{ marginTop: 0 }}>Case 2: Dangerous sink (UNSAFE innerHTML)</h4>
            <p style={{ margin: "8px 0" }}>
              This inserts the string as HTML into the DOM. If attacker controls the string (from
              DB/API/URL), this can enable XSS. 
            </p>

            <div
              style={{ background: "#fff7ed", padding: 8, borderRadius: 6 }}
              dangerouslySetInnerHTML={{ __html: effectiveValue }}
            />

            <p style={{ marginTop: 10, marginBottom: 0 }}>
              This is how devs “accidentally” create XSS: a product wants rich text, so they switch
              from safe text rendering to HTML rendering.
            </p>
          </div>

          {/* Case 3 */}
          <div style={{ padding: 12, border: "1px solid #22c55e", borderRadius: 8 }}>
            <h4 style={{ marginTop: 0 }}>Case 3: Dangerous sink + mitigation (sanitize)</h4>
            <p style={{ margin: "8px 0" }}>
              If you must render HTML, sanitize first. OWASP recommends sanitization and
              specifically recommends DOMPurify for HTML sanitization. 
            </p>

            <div
              style={{ background: "#f0fdf4", padding: 8, borderRadius: 6 }}
              dangerouslySetInnerHTML={{ __html: sanitized }}
            />

            <details style={{ marginTop: 10 }}>
              <summary>See sanitized HTML string</summary>
              <pre style={{ whiteSpace: "pre-wrap" }}>{sanitized}</pre>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
