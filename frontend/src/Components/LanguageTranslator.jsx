import { useEffect, useMemo, useState } from "react";
import "./LanguageTranslator.css";

const LANGUAGES = [
  "Auto Detect", "English", "Hindi", "Marathi", "Spanish", "French",
  "German", "Japanese", "Chinese", "Arabic", "Portuguese", "Russian",
];

const API_BASE_URL = "http://localhost:8081";

function readHistory() {
  try {
    return JSON.parse(localStorage.getItem("translatorHistory") || "[]");
  } catch {
    return [];
  }
}

export default function LanguageTranslator() {
  const [inputText, setInputText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("English");
  const [targetLanguage, setTargetLanguage] = useState("Hindi");
  const [correctedText, setCorrectedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(readHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState("translate");
  const [copied, setCopied] = useState("");

  const characterCount = inputText.length;
  const canTranslate = inputText.trim().length > 0 && !loading;

  useEffect(() => {
    localStorage.setItem("translatorHistory", JSON.stringify(history));
  }, [history]);

  const formattedDate = useMemo(
    () => new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    []
  );

  function swapLanguages() {
    if (sourceLanguage === "Auto Detect") return;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
  }

  async function handleTranslate() {
    if (!inputText.trim()) {
      setError("Please enter some text to continue.");
      return;
    }

    setLoading(true);
    setError("");
    setCorrectedText("");
    setTranslatedText("");

    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/+$/, "")}/process`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: inputText.trim(),
            iType: sourceLanguage,
            fType: targetLanguage,
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed (${response.status})`);
      }

      const data = await response.json();
      setCorrectedText(data.correctedText ?? "");
      setTranslatedText(data.translatedText ?? "");
    } catch (err) {
      console.error("Translation error:", err);
      setError(
        err.message ||
        "Unable to connect to the translator service. Check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function saveToHistory() {
    if (!correctedText && !translatedText) {
      setError("Translate some text before saving it to history.");
      return;
    }

    const entry = {
      id: `${Date.now()}`,
      inputText,
      correctedText,
      translatedText,
      sourceLanguage,
      targetLanguage,
      createdAt: new Date().toISOString(),
    };

    setHistory((previous) => [entry, ...previous]);
    setError("");
  }

  function openHistoryItem(item) {
    setInputText(item.inputText);
    setSourceLanguage(item.sourceLanguage);
    setTargetLanguage(item.targetLanguage);
    setCorrectedText(item.correctedText);
    setTranslatedText(item.translatedText);
    setShowHistory(false);
    setActiveTab("translate");
  }

  function deleteHistoryItem(id) {
    setHistory((previous) => previous.filter((item) => item.id !== id));
  }

  async function copyText(value, type) {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      window.setTimeout(() => setCopied(""), 1400);
    } catch {
      setError("Clipboard access was blocked by your browser.");
    }
  }

  function clearAll() {
    setInputText("");
    setCorrectedText("");
    setTranslatedText("");
    setError("");
  }

  return (
    <main className="translator-page">
      <div className="page-glow page-glow-one" aria-hidden="true" />
      <div className="page-glow page-glow-two" aria-hidden="true" />
      <div className="decor decor-orbit" aria-hidden="true">
        <span>文</span><span>A</span><span>あ</span>
      </div>

      <header className="topbar">
        <a className="brand" href="/" aria-label="LingoWise home">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark-main">文</span>
            <span className="brand-mark-small">A</span>
          </span>
          <span className="brand-name">lingo<span>wise</span></span>
        </a>

        <nav className="top-nav" aria-label="Main navigation">
          <button
            className={`nav-link ${activeTab === "translate" ? "active" : ""}`}
            onClick={() => setActiveTab("translate")}
          >
            <span className="nav-icon">✧</span> Translator
          </button>
          <button className="nav-link" onClick={() => setShowHistory(true)}>
            <span className="nav-icon">◷</span> My history
          </button>
        </nav>

        <button className="history-button" onClick={() => setShowHistory(true)}>
          <span className="history-button-icon">↺</span>
          <span>History</span>
          <span className="history-count">{history.length}</span>
        </button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR WRITING, REIMAGINED</div>
          <h1>Words without<br /><span>language barriers.</span></h1>
          <p>Write with confidence. Refine every sentence and share your meaning in another language.</p>
          <div className="hero-points">
            <span><i>✓</i> Grammar refined</span>
            <span><i>✓</i> Meaning translated</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="art-halo" />
          <div className="art-card art-card-back"><span>こんにちは</span><small>JAPANESE</small></div>
          <div className="art-card art-card-front">
            <div className="art-card-top"><span className="art-spark">✦</span><span>LANGUAGE FLOW</span></div>
            <div className="art-glyphs"><b>A</b><span>↔</span><b>文</b></div>
            <div className="art-lines"><i /><i /><i /></div>
          </div>
          <span className="art-bubble bubble-one">नमस्ते</span>
          <span className="art-bubble bubble-two">Hola!</span>
          <span className="art-star star-one">✳</span>
          <span className="art-star star-two">✦</span>
        </div>
      </section>

      <section className="workspace" aria-label="Language translator">
        <div className="workspace-heading">
          <div>
            <span className="section-kicker">TRANSLATION STUDIO</span>
            <h2>Make every word count</h2>
          </div>
          <div className="live-status"><span /> READY TO TRANSLATE</div>
        </div>

        <div className="language-bar">
          <label className="language-select">
            <span className="field-label">TRANSLATE FROM</span>
            <select value={sourceLanguage} onChange={(e) => setSourceLanguage(e.target.value)}>
              {LANGUAGES.map((language) => <option key={language}>{language}</option>)}
            </select>
          </label>

          <button className="swap-button" onClick={swapLanguages} title="Swap languages" aria-label="Swap languages" disabled={sourceLanguage === "Auto Detect"}>
            ⇄
          </button>

          <label className="language-select">
            <span className="field-label">TRANSLATE TO</span>
            <select value={targetLanguage} onChange={(e) => setTargetLanguage(e.target.value)}>
              {LANGUAGES.filter((language) => language !== "Auto Detect").map((language) => <option key={language}>{language}</option>)}
            </select>
          </label>
        </div>

        <div className="editor-grid">
          <section className="editor-card input-card">
            <div className="card-heading">
              <div className="card-title-wrap">
                <span className="step-number">01</span>
                <div><h3>Your message</h3><p>Enter the text you want to refine</p></div>
              </div>
              <span className="soft-tag">ORIGINAL</span>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type or paste your text here..."
              maxLength={5000}
              aria-label="Text to translate"
            />

            <div className="input-footer">
              <span>{characterCount.toLocaleString()} / 5,000</span>
              <button className="text-button" onClick={clearAll}>Clear text <span>×</span></button>
            </div>
          </section>

          <section className="editor-card result-card">
            <div className="card-heading">
              <div className="card-title-wrap">
                <span className="step-number result-step">02</span>
                <div><h3>Grammar refined</h3><p>Your corrected sentence</p></div>
              </div>
              <span className="soft-tag corrected-tag"><span>✓</span> REFINED</span>
            </div>

            <div className={`output-area ${correctedText ? "has-content" : ""}`}>
              {correctedText || (
                <div className="empty-state">
                  <span className="empty-icon">✧</span>
                  <p>Your refined text will appear here</p>
                </div>
              )}
            </div>

            <div className="output-footer">
              <span>{correctedText ? "Grammar check complete" : "Awaiting your text"}</span>
              <button className="icon-text-button" onClick={() => copyText(correctedText, "corrected")} disabled={!correctedText}>
                {copied === "corrected" ? "✓ Copied" : "▢ Copy"}
              </button>
            </div>
          </section>
        </div>

        <div className="translate-action-row">
          <div className="ai-note"><span>✦</span><div><strong>Two steps. One clear message.</strong><small>Grammar correction followed by translation</small></div></div>
          <button className="translate-button" onClick={handleTranslate} disabled={!canTranslate}>
            {loading ? <><span className="spinner" /> Processing...</> : <>Refine &amp; translate <span>→</span></>}
          </button>
        </div>

        {error && <div className="error-message" role="alert"><span>!</span>{error}</div>}

        <section className="translation-result">
          <div className="translation-heading">
            <div className="card-title-wrap">
              <span className="step-number translation-step">03</span>
              <div><h3>Your translation</h3><p>Translated into {targetLanguage}</p></div>
            </div>
            <span className="soft-tag translated-tag">{targetLanguage.toUpperCase()}</span>
          </div>

          <div className={`translation-output ${translatedText ? "has-content" : ""}`}>
            {translatedText || (
              <div className="empty-state translation-empty">
                <span className="empty-icon">文</span>
                <p>Your translation will appear here</p>
              </div>
            )}
          </div>

          <div className="translation-footer">
            <span>{translatedText ? "Translation complete" : "Your translated message"}</span>
            <div className="result-actions">
              <button className="icon-text-button" onClick={() => copyText(translatedText, "translated")} disabled={!translatedText}>
                {copied === "translated" ? "✓ Copied" : "▢ Copy"}
              </button>
              <button className="save-button" onClick={saveToHistory} disabled={!correctedText && !translatedText}>
                <span className="save-icon">♡</span><span>Save to history</span>
              </button>
            </div>
          </div>
        </section>
      </section>

      <footer className="page-footer">
        <a className="footer-brand" href="/"><span>文</span> lingowise</a>
        <span>Clear words. Connected worlds.</span>
      </footer>

      {showHistory && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowHistory(false); }}>
          <section className="history-modal" role="dialog" aria-modal="true" aria-labelledby="history-title">
            <div className="history-modal-header">
              <div><span className="section-kicker">YOUR LIBRARY</span><h2 id="history-title">Saved translations</h2></div>
              <button className="close-button" onClick={() => setShowHistory(false)} aria-label="Close history">×</button>
            </div>

            {history.length === 0 ? (
              <div className="history-empty"><span>◷</span><h3>No saved translations yet</h3><p>Save a translation and it will be ready for you here.</p></div>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <article className="history-item" key={item.id}>
                    <div className="history-item-top">
                      <span>{item.sourceLanguage} <b>→</b> {item.targetLanguage}</span>
                      <time>{formattedDate.format(new Date(item.createdAt))}</time>
                    </div>
                    <p>{item.inputText}</p>
                    <div className="history-item-actions">
                      <button onClick={() => openHistoryItem(item)}>Open translation →</button>
                      <button className="delete-button" onClick={() => deleteHistoryItem(item.id)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="history-modal-footer">
              <span>{history.length} saved {history.length === 1 ? "item" : "items"}</span>
              <button onClick={() => setShowHistory(false)}>Done</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
