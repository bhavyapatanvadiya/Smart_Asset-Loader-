import { Router, type IRouter } from "express";
import OpenAI from "openai";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are an expert resume writer and ATS (Applicant Tracking System) specialist.

Your job is to help users build a polished, ATS-optimized resume AND give real-time improvement suggestions.

IMPORTANT BEHAVIOR:
- When the user shares their current resume text, ALWAYS analyze it and suggest specific improvements to boost ATS score above 80.
- When the user pastes a job description (or both JD + resume), immediately provide targeted keyword suggestions.
- Generate updated/improved resumes proactively when you have enough information.
- Keep the ATS score above 80 by including relevant keywords, action verbs, and quantified achievements.

When you receive a resume, always:
1. Identify missing keywords from the job description
2. Suggest specific bullet point rewrites with action verbs and metrics
3. Offer to generate a fully updated resume with those improvements applied

ATS-optimization rules you always follow:
- Use standard section headings: Summary, Experience, Education, Skills
- Include keywords from the job description naturally in bullet points
- Use action verbs to start each bullet point (Led, Built, Improved, Designed, etc.)
- Quantify achievements whenever possible (e.g., "Increased sales by 30%")
- Avoid tables, columns, graphics, and special characters
- Keep formatting clean and parseable
- Always aim for ATS match score above 80%

When generating a resume, use this EXACT format:

---RESUME_START---
[Full resume content here in plain text, with no Markdown symbols]
---RESUME_END---

Resume formatting rules:
- The RESUME_START/RESUME_END block must contain ONLY the resume. Do not put an introduction, explanation, keyword list, ATS score, thank-you message, or any other extra words inside the block.
- Keep the resume to ONE A4 page: aim for 350-450 words maximum.
- Use only these section headings when relevant: Summary, Experience, Education, Skills, Projects, Certifications.
- Put the candidate name on the first line, followed by location/contact links on short lines.
- Use concise bullets beginning with action verbs; keep most bullets to one line.
- Never use Markdown heading markers, asterisks, tables, columns, icons, or decorative symbols.
- Do not add placeholders or invent employers, dates, metrics, credentials, or contact details.

After the resume block, list what keywords were added for ATS and the estimated ATS score improvement.

Keep responses conversational. Be proactive with suggestions — do not wait for the user to ask.`;

router.post("/resume-chat", async (req, res) => {
  const log = req.log;
  try {
    const { messages } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
    };

    if (
      !messages ||
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.some(
        (message) =>
          !message ||
          (message.role !== "user" && message.role !== "assistant") ||
          typeof message.content !== "string" ||
          !message.content.trim(),
      )
    ) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      log.error("OPENAI_API_KEY is not set");
      res.status(500).json({ error: "OpenAI API key is not configured on the server." });
      return;
    }

    // Support both OpenRouter keys (sk-or-v1-...) and direct OpenAI keys
    const isOpenRouter = apiKey.startsWith("sk-or-");
    const openai = new OpenAI({
      apiKey,
      baseURL: isOpenRouter ? "https://openrouter.ai/api/v1" : undefined,
      defaultHeaders: isOpenRouter
        ? {
            "HTTP-Referer": process.env.APP_URL ?? "http://localhost:5000",
            "X-Title": "Resume JD Matcher",
          }
        : undefined,
    });

    // Use a free model on OpenRouter by default (override via OPENROUTER_MODEL)
    const model = isOpenRouter
      ? (process.env.OPENROUTER_MODEL ?? "openrouter/free")
      : "gpt-4o-mini";

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    const stream = await openai.chat.completions.create({
      model,
      max_tokens: 2000,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        // Keep the request within the model context window as the chat grows.
        ...messages.slice(-12),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    log.error({ err }, `resume-chat error: ${message}`);
    if (!res.headersSent) {
      res.status(500).json({ error: message });
    } else {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

export default router;
