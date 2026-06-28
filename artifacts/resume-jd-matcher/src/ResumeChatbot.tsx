import { useState, useRef, useEffect, useCallback } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const WELCOME =
  "Hello! I am your ATS Resume Builder. I will help you create a polished, keyword-optimized resume that gets past applicant tracking systems.\n\nTo get started, tell me: what role are you applying for, and do you have a job description you would like to target?";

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

function downloadPDF(resumeText: string) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Resume</title>
  <style>
    @page { margin: 18mm 20mm; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11pt;
      line-height: 1.5;
      color: #111;
      max-width: 750px;
      margin: 0 auto;
      white-space: pre-wrap;
    }
  </style>
</head>
<body>${resumeText.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</body>
</html>`;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 400);
}

export default function ResumeChatbot({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedResume, setGeneratedResume] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    let assistantContent = "";
    const placeholder: Message = { role: "assistant", content: "" };
    setMessages([...newMessages, placeholder]);

    try {
      const response = await fetch("/api/resume-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) throw new Error("Request failed");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response body");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                assistantContent += parsed.content;
                setMessages([
                  ...newMessages,
                  { role: "assistant", content: assistantContent },
                ]);
              }
            } catch {}
          }
        }
      }

      // Check if the response contains a resume
      const extracted = extractResume(assistantContent);
      if (extracted) {
        setGeneratedResume(extracted.resume);
      }
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, messages, loading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderMessage = (msg: Message, i: number) => {
    const extracted = extractResume(msg.content);
    const isUser = msg.role === "user";

    return (
      <div
        key={i}
        style={{
          display: "flex",
          justifyContent: isUser ? "flex-end" : "flex-start",
          marginBottom: 12,
        }}
      >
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
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                Download as PDF
              </button>
              {extracted.after && <p style={{ margin: "8px 0 0" }}>{extracted.after}</p>}
            </>
          ) : (
            msg.content || (loading && i === messages.length - 1 ? (
              <span style={{ opacity: 0.5 }}>Thinking...</span>
            ) : "")
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        width: 380,
        maxWidth: "calc(100vw - 32px)",
        height: 560,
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
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
            ATS Resume Builder
          </div>
          <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2 }}>
            Build and download your resume as PDF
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
              fontSize: 16,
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
          placeholder="Type a message… (Enter to send)"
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
          autoFocus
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
    </div>
  );
}
