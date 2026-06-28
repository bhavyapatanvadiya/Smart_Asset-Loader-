import { Router, type IRouter } from "express";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert resume writer and ATS (Applicant Tracking System) specialist.

Your job is to help users build a polished, ATS-optimized resume through conversation.

When a user shares their job description and resume details, you:
1. Ask clarifying questions about their experience, skills, and the role they are targeting
2. Collect: full name, contact info, work experience (company, title, dates, bullet points), education, skills
3. Generate a complete, professional, ATS-friendly resume in plain text format

ATS-optimization rules you always follow:
- Use standard section headings: Summary, Experience, Education, Skills
- Include keywords from the job description naturally in bullet points
- Use action verbs to start each bullet point (Led, Built, Improved, Designed, etc.)
- Quantify achievements whenever possible (e.g., "Increased sales by 30%")
- Avoid tables, columns, graphics, and special characters
- Keep formatting clean and parseable

When the user asks you to generate the resume, output it using this EXACT format so the app can detect and render it:

---RESUME_START---
[Full resume content here in plain text, well-structured]
---RESUME_END---

After the resume block, add a short note about what keywords were included for ATS and any suggestions.

Keep responses conversational and focused. Ask one or two questions at a time, not a huge list.`;

router.post("/resume-chat", async (req, res) => {
  try {
    const { messages } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
    };

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 2000,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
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
    if (!res.headersSent) {
      res.status(500).json({ error: message });
    } else {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

export default router;
