import { useState, useCallback, useEffect } from "react";

// Comprehensive stop-word list (50+ common English stop words)
const STOP_WORDS = new Set([
  "the", "a", "an", "of", "for", "on", "at", "to", "in", "with",
  "without", "but", "or", "yet", "so", "as", "up", "down", "by",
  "from", "into", "through", "during", "including", "until", "against",
  "among", "throughout", "despite", "towards", "upon", "concerning",
  "about", "above", "after", "along", "and", "are", "be", "been",
  "being", "between", "both", "can", "did", "do", "does", "each",
  "few", "get", "had", "has", "have", "he", "her", "here", "him",
  "his", "how", "i", "if", "is", "it", "its", "just", "may", "me",
  "more", "my", "no", "not", "now", "off", "our", "out", "over",
  "own", "per", "she", "should", "some", "such", "than", "that",
  "their", "them", "then", "there", "these", "they", "this", "those",
  "us", "was", "we", "were", "what", "when", "where", "which", "who",
  "will", "would", "you", "your", "also", "all", "any", "other",
  "than", "able", "across", "because", "before", "must", "only",
  "same", "too", "very", "well", "while", "within",
]);

interface HistoryEntry {
  id: string;
  date: string;
  title: string;
  score: number;
}

interface AnalysisResult {
  score: number;
  found: string[];
  missing: string[];
}

// Extract meaningful keywords from text
function extractKeywords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")  // remove non-alpha chars
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  return new Set(words);
}

// Infer a title from the first 50 chars of the job description
function inferTitle(jd: string): string {
  const stripped = jd.trim().replace(/\s+/g, " ");
  return stripped.length > 50 ? stripped.slice(0, 50) + "…" : stripped || "Untitled";
}

const HISTORY_KEY = "rjd_history";

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 10)));
}

export default function App() {
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [copied, setCopied] = useState(false);

  // Sync history to localStorage whenever it changes
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const analyze = useCallback(() => {
    if (!jd.trim() || !resume.trim()) return;

    const jdKeywords = extractKeywords(jd);
    const resumeKeywords = extractKeywords(resume);

    const found: string[] = [];
    const missing: string[] = [];

    jdKeywords.forEach((kw) => {
      if (resumeKeywords.has(kw)) {
        found.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const total = jdKeywords.size;
    const score = total === 0 ? 0 : Math.round((found.length / total) * 100);

    setResult({ score, found: found.sort(), missing: missing.sort() });

    // Add to history
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleString(),
      title: inferTitle(jd),
      score,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 10));
  }, [jd, resume]);

  const copyMissing = useCallback(() => {
    if (!result) return;
    navigator.clipboard.writeText(result.missing.join(", ")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [result]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // Score colour band
  const scoreColor =
    result === null
      ? "#2563eb"
      : result.score >= 70
      ? "#16a34a"
      : result.score >= 40
      ? "#d97706"
      : "#dc2626";

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", background: "#f8fafc", minHeight: "100vh", color: "#1e293b" }}>

      {/* Header */}
      <header style={{ background: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "24px 0" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#1e40af", letterSpacing: "-0.3px" }}>
            Resume-JD Matcher
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "#64748b" }}>
            Find missing keywords in your resume for better ATS scores
          </p>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px" }}>

        {/* Input section */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 24 }}>
          <div>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: 14, color: "#374151" }}>
              Paste Job Description here
            </label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description..."
              rows={12}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                border: "1.5px solid #cbd5e1",
                borderRadius: 8,
                fontSize: 14,
                lineHeight: 1.6,
                resize: "vertical",
                outline: "none",
                transition: "border-color 0.15s",
                background: "#ffffff",
                color: "#1e293b",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
            />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: 14, color: "#374151" }}>
              Paste your Resume here
            </label>
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your resume content..."
              rows={12}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                border: "1.5px solid #cbd5e1",
                borderRadius: 8,
                fontSize: 14,
                lineHeight: 1.6,
                resize: "vertical",
                outline: "none",
                transition: "border-color 0.15s",
                background: "#ffffff",
                color: "#1e293b",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
            />
          </div>
        </div>

        {/* Analyze button */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <button
            onClick={analyze}
            disabled={!jd.trim() || !resume.trim()}
            style={{
              background: jd.trim() && resume.trim() ? "#2563eb" : "#94a3b8",
              color: "#ffffff",
              border: "none",
              padding: "13px 40px",
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: jd.trim() && resume.trim() ? "pointer" : "not-allowed",
              transition: "background 0.15s, transform 0.1s",
              letterSpacing: "0.2px",
            }}
            onMouseEnter={(e) => {
              if (jd.trim() && resume.trim()) {
                (e.target as HTMLButtonElement).style.background = "#1d4ed8";
              }
            }}
            onMouseLeave={(e) => {
              if (jd.trim() && resume.trim()) {
                (e.target as HTMLButtonElement).style.background = "#2563eb";
              }
            }}
          >
            Analyze
          </button>
        </div>

        {/* Results */}
        {result && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 28, marginBottom: 32 }}>
            <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#1e293b" }}>
              Analysis Results
            </h2>

            {/* Score bar */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#374151" }}>Match Score</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: scoreColor }}>{result.score}%</span>
              </div>
              <div style={{ background: "#f1f5f9", borderRadius: 999, height: 14, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${result.score}%`,
                    background: `linear-gradient(90deg, ${scoreColor}cc, ${scoreColor})`,
                    borderRadius: 999,
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
              <p style={{ margin: "8px 0 0", fontSize: 12, color: "#64748b" }}>
                {result.found.length} of {result.found.length + result.missing.length} job description keywords found in your resume
              </p>
            </div>

            {/* Keywords side by side */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
              {/* Found */}
              <div>
                <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#16a34a" }}>
                  Keywords Found in Your Resume ({result.found.length})
                </h3>
                {result.found.length === 0 ? (
                  <p style={{ fontSize: 13, color: "#64748b", fontStyle: "italic" }}>None found.</p>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {result.found.map((kw) => (
                      <span
                        key={kw}
                        style={{
                          display: "inline-block",
                          padding: "3px 10px",
                          background: "#dcfce7",
                          color: "#15803d",
                          borderRadius: 999,
                          fontSize: 13,
                          fontWeight: 500,
                          border: "1px solid #bbf7d0",
                        }}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#dc2626" }}>
                    Missing Keywords ({result.missing.length})
                  </h3>
                  {result.missing.length > 0 && (
                    <button
                      onClick={copyMissing}
                      style={{
                        background: copied ? "#16a34a" : "#f1f5f9",
                        color: copied ? "#ffffff" : "#374151",
                        border: "1px solid " + (copied ? "#16a34a" : "#e2e8f0"),
                        padding: "4px 12px",
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {copied ? "Copied!" : "Copy Missing Keywords"}
                    </button>
                  )}
                </div>
                {result.missing.length === 0 ? (
                  <p style={{ fontSize: 13, color: "#16a34a", fontStyle: "italic" }}>
                    All keywords found — great match!
                  </p>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {result.missing.map((kw) => (
                      <span
                        key={kw}
                        style={{
                          display: "inline-block",
                          padding: "3px 10px",
                          background: "#fee2e2",
                          color: "#b91c1c",
                          borderRadius: 999,
                          fontSize: 13,
                          fontWeight: 500,
                          border: "1px solid #fecaca",
                        }}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1e293b" }}>
                Analysis History
              </h2>
              <button
                onClick={clearHistory}
                style={{
                  background: "transparent",
                  color: "#64748b",
                  border: "1px solid #e2e8f0",
                  padding: "5px 14px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLButtonElement).style.borderColor = "#dc2626";
                  (e.target as HTMLButtonElement).style.color = "#dc2626";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLButtonElement).style.borderColor = "#e2e8f0";
                  (e.target as HTMLButtonElement).style.color = "#64748b";
                }}
              >
                Clear History
              </button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                    <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 600, color: "#64748b", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Date</th>
                    <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 600, color: "#64748b", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Job Description</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontWeight: 600, color: "#64748b", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry) => {
                    const entryColor =
                      entry.score >= 70 ? "#16a34a" : entry.score >= 40 ? "#d97706" : "#dc2626";
                    return (
                      <tr
                        key={entry.id}
                        style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.1s" }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "#f8fafc")}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
                      >
                        <td style={{ padding: "10px 12px", color: "#64748b", whiteSpace: "nowrap", fontSize: 13 }}>{entry.date}</td>
                        <td style={{ padding: "10px 12px", color: "#374151", maxWidth: 420 }}>
                          <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {entry.title}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "2px 10px",
                              background: entryColor + "18",
                              color: entryColor,
                              borderRadius: 999,
                              fontWeight: 700,
                              fontSize: 13,
                            }}
                          >
                            {entry.score}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #e2e8f0", padding: "20px 24px", marginTop: 40, textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>
          Resume-JD Matcher — works entirely offline. No data leaves your browser.
        </p>
      </footer>
    </div>
  );
}
