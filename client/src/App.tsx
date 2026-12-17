import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import LandingPage from "./LandingPage";
import AnalyzerPage from "./AnalyzerPage";
import ResumeChatbot from "./ResumeChatbot";

export interface AnalyzerContext {
  jd: string;
  resume: string;
  missing: string[];
  score: number;
}

export default function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [analyzerContext, setAnalyzerContext] = useState<AnalyzerContext | null>(null);

  const handleAnalyze = (ctx: AnalyzerContext) => {
    setAnalyzerContext(ctx);
    setChatOpen(true);
  };

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<AnalyzerPage onAnalyze={handleAnalyze} />} />
      </Routes>

      {/* Floating chatbot button — visible when chat is closed */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          title="Build your ATS resume"
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #1e40af, #2563eb)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 20px rgba(37,99,235,0.45)",
            cursor: "pointer",
            fontSize: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9998,
            transition: "transform 0.15s, box-shadow 0.15s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 28px rgba(37,99,235,0.55)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 20px rgba(37,99,235,0.45)";
          }}
        >
          💬
        </button>
      )}

      {chatOpen && (
        <ResumeChatbot
          onClose={() => setChatOpen(false)}
          initialContext={analyzerContext}
        />
      )}
    </>
  );
}
