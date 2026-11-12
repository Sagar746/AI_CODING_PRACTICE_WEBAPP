import "./PyPathHome.css";

export default function PyPathHome() {
  return (
    <div className="pypath-home">
      <header className="pp-header">
        <nav className="pp-nav">
          <a href="/" className="pp-brand">
            <span className="pp-logo">&gt;_</span>
            <span>Py <span className="pp-green">Path</span></span>
          </a>

          <div className="pp-actions">
            <button
              type="button"
              className="pp-button pp-outline"
              onClick={() => window.print()}
            >
              Export PDF
            </button>
            <a href="/login" className="pp-button pp-outline">Sign in</a>
            <a href="/register" className="pp-button pp-primary">Get started</a>
          </div>
        </nav>
      </header>

      <main className="pp-hero">
        <section>
          <p className="pp-eyebrow">Learn Python by doing</p>
          <h1>Build real coding skills, one challenge at a time.</h1>
          <p className="pp-description">
            Follow a guided Python path, solve hands-on exercises, and get
            instant feedback that shows exactly where to improve.
          </p>

          <a href="/register" className="pp-button pp-primary pp-start">
            Start learning free
          </a>

          <div className="pp-stats">
            <div><strong>13</strong><span>guided levels</span></div>
            <div><strong>39</strong><span>core concepts</span></div>
            <div><strong>Instant</strong><span>code feedback</span></div>
          </div>
        </section>

        <section className="pp-editor" aria-label="Python challenge preview">
          <div className="pp-editor-header">
            <span>challenge.py</span>
            <div className="pp-dots" aria-hidden="true">
              <i /><i /><i />
            </div>
          </div>

          <pre className="pp-code"><code>
            <span className="pp-comment"># Complete the function below</span>{"\n"}
            <span className="pp-keyword">def</span>{" "}
            <span className="pp-function">count_vowels</span>(text):{"\n"}
            {"    "}vowels = <span className="pp-string">"aeiou"</span>{"\n"}
            {"    "}<span className="pp-keyword">return</span>{" "}
            sum(1 <span className="pp-keyword">for</span> char{" "}
            <span className="pp-keyword">in</span> text.lower(){"\n"}
            {"        "}<span className="pp-keyword">if</span> char{" "}
            <span className="pp-keyword">in</span> vowels){"\n\n"}
            print(count_vowels(<span className="pp-string">"PyPath"</span>))
          </code></pre>

          <div className="pp-editor-footer">
            <span>All tests passed</span>
            <strong>3 / 3</strong>
          </div>
        </section>
      </main>
    </div>
  );
}
