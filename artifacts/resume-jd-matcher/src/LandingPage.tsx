import { useNavigate } from "react-router-dom";

const features = [
  {
    title: "Keyword Gap Analysis",
    description:
      "Instantly see which keywords from the job description are missing in your resume so you know exactly what to add.",
  },
  {
    title: "ATS Match Score",
    description:
      "Get a percentage score showing how well your resume aligns with the job description — the same way applicant tracking systems evaluate you.",
  },
  {
    title: "One-Click Copy",
    description:
      "Copy all missing keywords to your clipboard with a single click, ready to weave into your resume.",
  },
  {
    title: "Analysis History",
    description:
      "Your last 10 analyses are saved locally in your browser. Track your improvement across multiple applications.",
  },
  {
    title: "100% Private",
    description:
      "Everything runs inside your browser. No data is ever sent to a server, so your resume stays completely private.",
  },
  {
    title: "Multi-Job Comparison",
    description:
      "Run analyses against multiple job descriptions and use the history table to compare your scores side by side — find the roles where you are the strongest candidate.",
  },
  {
    title: "Instant Results",
    description:
      "No waiting, no loading spinners. Your match score and full keyword breakdown appear the moment you click Analyze.",
  },
  {
    title: "Resume-Friendly Suggestions",
    description:
      "Missing keywords are displayed as tags you can directly reference when rewriting your resume bullet points for a better fit.",
  },
  {
    title: "Role Tailoring Made Easy",
    description:
      "Customize your resume for every application without starting from scratch — identify the gaps, fill them in, and apply with confidence.",
  },
];

const steps = [
  { number: "1", label: "Paste the Job Description", detail: "Copy the full posting into the left panel." },
  { number: "2", label: "Paste Your Resume", detail: "Copy your resume text into the right panel." },
  { number: "3", label: "Click Analyze", detail: "Receive your match score and keyword breakdown instantly." },
  { number: "4", label: "Update and Repeat", detail: "Add missing keywords to your resume and re-analyze to improve your score." },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", color: "#1e293b", background: "#f8fafc" }}>

      {/* Nav */}
      <nav style={{ background: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
        <span style={{ fontWeight: 700, fontSize: 17, color: "#1e40af", letterSpacing: "-0.2px" }}>
          Resume-JD Matcher
        </span>
        <button
          onClick={() => navigate("/app")}
          style={{
            background: "#2563eb",
            color: "#ffffff",
            border: "none",
            padding: "8px 20px",
            borderRadius: 7,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.background = "#1d4ed8")}
          onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.background = "#2563eb")}
        >
          Launch App
        </button>
      </nav>

      {/* Hero */}
      <section style={{ background: "linear-gradient(135deg, #1e40af 0%, #2563eb 60%, #3b82f6 100%)", color: "#ffffff", padding: "80px 24px 90px", textAlign: "center" }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <h1 style={{ margin: "0 0 20px", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.5px" }}>
            Get More Interviews by Matching Your Resume to Every Job
          </h1>
          <p style={{ margin: "0 0 36px", fontSize: "clamp(16px, 2vw, 19px)", lineHeight: 1.7, color: "rgba(255,255,255,0.88)" }}>
            Paste a job description and your resume. We extract the keywords that ATS systems look for, show you exactly what is missing, and give you a match score — in seconds.
          </p>
          <button
            onClick={() => navigate("/app")}
            style={{
              background: "#ffffff",
              color: "#1e40af",
              border: "none",
              padding: "15px 44px",
              borderRadius: 9,
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              transition: "transform 0.15s, box-shadow 0.15s",
              boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
              letterSpacing: "0.1px",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.target as HTMLButtonElement).style.boxShadow = "0 8px 32px rgba(0,0,0,0.22)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(0)";
              (e.target as HTMLButtonElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.18)";
            }}
          >
            Analyze My Resume — It is Free
          </button>
          <p style={{ margin: "14px 0 0", fontSize: 13, color: "rgba(255,255,255,0.65)" }}>
            No sign-up. No data stored on any server. Your content never leaves your browser.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "72px 24px", background: "#ffffff" }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", margin: "0 0 8px", fontSize: 30, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.3px" }}>
            How It Works
          </h2>
          <p style={{ textAlign: "center", margin: "0 0 48px", fontSize: 16, color: "#64748b" }}>
            Four steps, under a minute.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 24 }}>
            {steps.map((step) => (
              <div key={step.number} style={{ textAlign: "center", padding: "28px 20px", background: "#f8fafc", borderRadius: 12, border: "1px solid #e2e8f0" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#2563eb", color: "#ffffff", fontSize: 18, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  {step.number}
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{step.label}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "72px 24px", background: "#f8fafc" }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", margin: "0 0 8px", fontSize: 30, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.3px" }}>
            Everything You Need
          </h2>
          <p style={{ textAlign: "center", margin: "0 0 48px", fontSize: 16, color: "#64748b" }}>
            A focused tool that does one thing exceptionally well.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20 }}>
            {features.map((f) => (
              <div
                key={f.title}
                style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "24px 22px", transition: "box-shadow 0.15s, transform 0.15s" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(37,99,235,0.10)";
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                }}
              >
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#2563eb", marginBottom: 14 }} />
                <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{f.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.65 }}>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)", padding: "64px 24px", textAlign: "center" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 30, fontWeight: 800, color: "#ffffff", letterSpacing: "-0.3px" }}>
            Ready to close the keyword gap?
          </h2>
          <p style={{ margin: "0 0 32px", fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 1.65 }}>
            Open the analyzer, paste your details, and see your score in seconds.
          </p>
          <button
            onClick={() => navigate("/app")}
            style={{
              background: "#ffffff",
              color: "#1e40af",
              border: "none",
              padding: "14px 40px",
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              transition: "transform 0.15s, box-shadow 0.15s",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.target as HTMLButtonElement).style.boxShadow = "0 8px 28px rgba(0,0,0,0.2)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.transform = "translateY(0)";
              (e.target as HTMLButtonElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.15)";
            }}
          >
            Open Resume-JD Matcher
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", padding: "24px", textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>
          Resume-JD Matcher — 100% client-side. No account, no server, no tracking.
        </p>
      </footer>
    </div>
  );
}
