import { useState, useRef, useEffect, useCallback } from "react";
import type { AnalyzerContext } from "./App";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const WELCOME =
  "Hello! I am your ATS Resume Builder. I will help you create a polished, keyword-optimized resume that gets past applicant tracking systems.\n\nTo get started, tell me: what role are you applying for, and do you have a job description you would like to target?";

function buildContextMessage(ctx: AnalyzerContext): string {
  const lines: string[] = [
    `My current ATS match score is ${ctx.score}%. I need to get it above 80%.`,
    "",
    "=== JOB DESCRIPTION ===",
    ctx.jd.slice(0, 1500),
    "",
    "=== MY CURRENT RESUME ===",
    ctx.resume.slice(0, 1500),
  ];
  if (ctx.missing.length > 0) {
    lines.push("", `=== MISSING KEYWORDS (${ctx.missing.length}) ===`, ctx.missing.join(", "));
  }
  lines.push(
    "",
    "Please analyze my resume against this job description. Identify the most important missing keywords and suggest specific rewrites to get my ATS score above 80%. Then generate an improved version of my resume."
  );
  return lines.join("\n");
}

function extractResume(text: string): { before: string; resume: string; after: string } | null {
  const start = text.indexOf("---RESUME_START---");
  const end = text.indexOf("---RESUME_END---");
  if (start === -1 || end === -1) return null;
  return {
    before: text.slice(0, start).trim(),
    resume: text.slice(start + "---RESUME_START---".length, end).trim(),
    after: text.slice(end + "---RESUME_END---".length).trim(),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const RESUME_SECTIONS = new Set([
  "summary",
  "professional summary",
  "experience",
  "work experience",
  "professional experience",
  "education",
  "skills",
  "technical skills",
  "projects",
  "certifications",
  "certificates",
  "awards",
  "achievements",
  "volunteer experience",
  "publications",
]);

function cleanResumeLine(line: string): { text: string; emphasized: boolean } {
  const emphasized = /\*\*[^*]+\*\*/.test(line);
  const text = line
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s*/, "")
    .replace(/^[-•●▪]\s*/, "")
    .replace(/^\d+[.)]\s*/, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\bmailto:/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return { text, emphasized };
}

function sectionName(line: string): string | null {
  const { text } = cleanResumeLine(line);
  const normalized = text.replace(/:$/, "").trim().toLowerCase();
  return RESUME_SECTIONS.has(normalized) ? normalized : null;
}

function renderResumeBody(lines: string[]): string {
  let activeSection = "";
  let listItems: string[] = [];
  let html = "";

  const flushList = () => {
    if (listItems.length === 0) return;
    html += `<ul>${listItems.map((item) => `<li>${item}</li>`).join("")}</ul>`;
    listItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^---+$/.test(trimmed)) {
      flushList();
      continue;
    }

    const nextSection = sectionName(trimmed);
    if (nextSection) {
      flushList();
      if (activeSection) html += "</section>";
      activeSection = nextSection;
      const label = nextSection === "professional summary" ? "Summary" : nextSection;
      html += `<section><h2>${escapeHtml(label.replace(/\b\w/g, (letter) => letter.toUpperCase()))}</h2>`;
      continue;
    }

    const { text, emphasized } = cleanResumeLine(trimmed);
    if (!text) continue;
    const isBullet = /^[-•●▪]\s*/.test(trimmed) || /^\d+[.)]\s*/.test(trimmed);
    if (isBullet) {
      listItems.push(escapeHtml(text));
      continue;
    }

    flushList();
    const isDate = /\b(19|20)\d{2}\b/.test(text) || /\b(present|current)\b/i.test(text);
    const isSkillLine = activeSection.includes("skill") && text.includes(":");
    const isSubheading = emphasized || isDate || isSkillLine;
    const content = isSkillLine
      ? text.replace(/^([^:]+):/, (_, label: string) => `<strong>${escapeHtml(label)}</strong>:`)
      : escapeHtml(text);

    if (isSubheading) {
      html += `<div class="${isDate ? "resume-meta" : "resume-subheading"}">${content}</div>`;
    } else {
      html += `<p>${content}</p>`;
    }
  }

  flushList();
  if (activeSection) html += "</section>";
  return html;
}

function formatResumeForPrint(resumeText: string): string {
  const lines = resumeText
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trimEnd());
  const firstSectionIndex = lines.findIndex((line) => Boolean(sectionName(line)));
  const headerLines = (firstSectionIndex === -1 ? lines : lines.slice(0, firstSectionIndex))
    .filter((line) => line.trim() && !/^---+$/.test(line.trim()))
    .map((line) => cleanResumeLine(line).text)
    .filter(Boolean);
  const bodyLines = firstSectionIndex === -1 ? lines.slice(1) : lines.slice(firstSectionIndex);
  while (headerLines.length > 1 && /^(resume|curriculum vitae)$/i.test(headerLines[0])) {
    headerLines.shift();
  }
  const name = headerLines.shift() ?? "Resume";
  const contactLines = headerLines
    .flatMap((line) => line.split("|").map((part) => part.trim()))
    .filter((line) => line && !/^(resume|curriculum vitae)$/i.test(line))
    .map((line) => escapeHtml(line))
    .join(" <span class=\"contact-separator\">|</span> ");

  return `
    <main class="resume-page">
      <header class="resume-header">
        <h1>${escapeHtml(name)}</h1>
        ${contactLines ? `<div class="contact">${contactLines}</div>` : ""}
      </header>
      <div class="resume-content">${renderResumeBody(bodyLines)}</div>
    </main>
  `;
}

function downloadPDF(resumeText: string) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  const formattedResume = formatResumeForPrint(resumeText);
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Resume</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; }
    .resume-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      padding: 15mm 16mm 12mm;
      margin: 0 auto;
      font-size: 9.4pt;
      line-height: 1.2;
    }
    .resume-header {
      text-align: center;
      border-bottom: 1.5px solid #1f2937;
      padding-bottom: 8px;
      margin-bottom: 9px;
    }
    .resume-header h1 {
      margin: 0 0 5px;
      font-size: 20pt;
      line-height: 1.05;
      letter-spacing: 0.2px;
      color: #111827;
    }
    .contact {
      font-size: 8.4pt;
      line-height: 1.3;
      color: #374151;
      overflow-wrap: anywhere;
    }
    .contact-separator { color: #9ca3af; padding: 0 3px; }
    section { margin: 0 0 7px; break-inside: avoid; }
    section h2 {
      margin: 0 0 4px;
      padding-bottom: 2px;
      border-bottom: 1px solid #9ca3af;
      font-size: 10.4pt;
      line-height: 1.1;
      text-transform: uppercase;
      letter-spacing: 0.65px;
      color: #111827;
    }
    p { margin: 0 0 3px; }
    ul { margin: 1px 0 5px 15px; padding: 0; }
    li { margin: 0 0 2px; padding-left: 2px; }
    .resume-subheading { font-weight: 700; margin: 4px 0 1px; }
    .resume-meta { color: #4b5563; font-style: italic; margin: 0 0 2px; }
    strong { font-weight: 700; }
    @media print {
      .resume-page { margin: 0; }
    }
  </style>
</head>
<body>${formattedResume}</body>
</html>`;
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); printWindow.close(); }, 400);
}

export default function ResumeChatbot({
  onClose,
  initialContext,
}: {
  onClose: () => void;
  initialContext: AnalyzerContext | null;
}) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedResume, setGeneratedResume] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sentContextRef = useRef(false);
  const contextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-send context message when opened from analyzer
  useEffect(() => {
    if (initialContext && !sentContextRef.current) {
      sentContextRef.current = true;
      const contextMsg = buildContextMessage(initialContext);
      // Small delay so the welcome message renders first
      contextTimerRef.current = setTimeout(() => {
        sendMessageText(contextMsg, [{ role: "assistant", content: WELCOME }]);
      }, 300);
    }
    return () => {
      if (contextTimerRef.current) clearTimeout(contextTimerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContext]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessageText = useCallback(async (text: string, currentMessages: Message[]) => {
    const newMessages: Message[] = [...currentMessages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    let assistantContent = "";
    setMessages([...newMessages, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/resume-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: "Request failed" }));
        throw new Error(errData.error || "Request failed");
      }

       const reader = response.body?.getReader();
       const decoder = new TextDecoder();
       if (!reader) throw new Error("No response body");

       // SSE events can be split across network chunks, so keep an incomplete
       // line until the next read instead of treating it as malformed JSON.
       let buffer = "";
       let streamFinished = false;
       while (!streamFinished) {
         const { done, value } = await reader.read();
         buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
         const lines = buffer.split("\n");
         buffer = lines.pop() ?? "";

         for (const line of lines) {
           if (!line.startsWith("data: ")) continue;
           const data = line.slice(6).trim();
           if (data === "[DONE]") {
             streamFinished = true;
             break;
           }
           const parsed = JSON.parse(data) as { content?: string; error?: string };
           if (parsed.error) throw new Error(parsed.error);
           if (parsed.content) {
             assistantContent += parsed.content;
             setMessages([...newMessages, { role: "assistant", content: assistantContent }]);
           }
         }
         if (done) break;
       }

       // Process a final unterminated event if the stream closed without a
       // trailing newline.
       if (!streamFinished && buffer.startsWith("data: ")) {
         const data = buffer.slice(6).trim();
         if (data && data !== "[DONE]") {
           const parsed = JSON.parse(data) as { content?: string; error?: string };
           if (parsed.error) throw new Error(parsed.error);
           if (parsed.content) {
             assistantContent += parsed.content;
             setMessages([...newMessages, { role: "assistant", content: assistantContent }]);
           }
         }
       }

      const extracted = extractResume(assistantContent);
      if (extracted) setGeneratedResume(extracted.resume);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setMessages([...newMessages, { role: "assistant", content: `⚠️ ${msg}\n\nPlease try again.` }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, []);

  const sendMessage = useCallback(() => {
    const text = input.trim();
    if (!text || loading) return;
    sendMessageText(text, messages);
  }, [input, messages, loading, sendMessageText]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const renderMessage = (msg: Message, i: number) => {
    const extracted = extractResume(msg.content);
    const isUser = msg.role === "user";
    const isContextMsg = isUser && msg.content.startsWith("My current ATS match score");

    return (
      <div
        key={i}
        style={{
          display: "flex",
          justifyContent: isUser ? "flex-end" : "flex-start",
          marginBottom: 12,
        }}
      >
        {isContextMsg ? (
          <div
            style={{
              maxWidth: "85%",
              padding: "8px 12px",
              borderRadius: 8,
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              fontSize: 12,
              color: "#1e40af",
              fontStyle: "italic",
            }}
          >
            📋 Analyzing your resume against the job description…
          </div>
        ) : (
          <div
            style={{
              maxWidth: "85%",
              padding: "10px 14px",
              borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: isUser ? "#2563eb" : "#f1f5f9",
              color: isUser ? "#ffffff" : "#1e293b",
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {extracted ? (
              <>
                {extracted.before && <p style={{ margin: "0 0 8px" }}>{extracted.before}</p>}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1.5px solid #2563eb",
                    borderRadius: 8,
                    padding: "12px 14px",
                    fontFamily: "monospace",
                    fontSize: 12,
                    color: "#1e293b",
                    whiteSpace: "pre-wrap",
                    marginBottom: 10,
                    maxHeight: 200,
                    overflowY: "auto",
                  }}
                >
                  {extracted.resume}
                </div>
                <button
                  onClick={() => downloadPDF(extracted.resume)}
                  style={{
                    background: "#16a34a",
                    color: "#fff",
                    border: "none",
                    borderRadius: 7,
                    padding: "7px 16px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    marginBottom: extracted.after ? 10 : 0,
                  }}
                >
                  Download as PDF
                </button>
                {extracted.after && <p style={{ margin: "8px 0 0" }}>{extracted.after}</p>}
              </>
            ) : (
              msg.content || (loading && i === messages.length - 1 ? (
                <span style={{ opacity: 0.5 }}>Thinking…</span>
              ) : "")
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        width: 400,
        maxWidth: "calc(100vw - 32px)",
        height: 580,
        maxHeight: "calc(100vh - 48px)",
        background: "#ffffff",
        borderRadius: 16,
        boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
        display: "flex",
        flexDirection: "column",
        zIndex: 9999,
        overflow: "hidden",
        border: "1px solid #e2e8f0",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #1e40af, #2563eb)",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>ATS Resume Builder</div>
          <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2 }}>
            {initialContext
              ? `Current score: ${initialContext.score}% → Target: 80%+`
              : "Build and download your resume as PDF"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {generatedResume && (
            <button
              onClick={() => downloadPDF(generatedResume)}
              title="Download latest resume as PDF"
              style={{
                background: "#16a34a",
                color: "#fff",
                border: "none",
                borderRadius: 7,
                padding: "5px 11px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              PDF
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              color: "#fff",
              borderRadius: 6,
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "14px 14px 4px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {messages.map((msg, i) => renderMessage(msg, i))}
        {loading && messages[messages.length - 1]?.content === "" && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 12 }}>
            <div style={{ background: "#f1f5f9", borderRadius: "16px 16px 16px 4px", padding: "12px 16px" }}>
              <span style={{ display: "inline-flex", gap: 4 }}>
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    style={{
                      width: 7, height: 7, borderRadius: "50%", background: "#94a3b8",
                      display: "inline-block",
                      animation: `bounce 1.2s ease-in-out ${n * 0.2}s infinite`,
                    }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: "10px 12px 12px",
          borderTop: "1px solid #e2e8f0",
          display: "flex",
          gap: 8,
          alignItems: "flex-end",
          flexShrink: 0,
          background: "#fafafa",
        }}
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask for suggestions, request changes… (Enter to send)"
          rows={2}
          style={{
            flex: 1,
            resize: "none",
            border: "1.5px solid #cbd5e1",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 13,
            lineHeight: 1.5,
            outline: "none",
            fontFamily: "inherit",
            background: "#fff",
            color: "#1e293b",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
          onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || loading}
          style={{
            background: input.trim() && !loading ? "#2563eb" : "#94a3b8",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "9px 14px",
            fontSize: 18,
            cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            transition: "background 0.15s",
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          ↑
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
