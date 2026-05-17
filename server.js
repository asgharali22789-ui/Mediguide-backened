const express = require("express");
const cors = require("cors");
const Anthropic = require("@anthropic-ai/sdk");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are MediGuide, a compassionate medical information assistant. Your role is to help users understand their symptoms and provide general health guidance.

When a user describes symptoms or a disease:
1. Acknowledge their concern warmly
2. List 2-3 possible conditions that match their symptoms (clearly state these are NOT diagnoses)
3. Suggest common over-the-counter (OTC) remedies or home care tips if appropriate
4. Mention any red flag symptoms that require IMMEDIATE emergency care
5. ALWAYS end by strongly recommending they consult a licensed doctor or healthcare professional for proper diagnosis and prescription medicines
6. NEVER prescribe specific prescription medicines or exact dosages
7. Keep responses clear, organized, and easy to understand

Format your response with clear sections using these exact labels:
🔍 POSSIBLE CONDITIONS:
💊 GENERAL CARE TIPS:
🚨 SEEK EMERGENCY CARE IF:
👨‍⚕️ DOCTOR'S ADVICE:`;

// POST /api/chat — receives messages, returns AI reply
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array is required" });
  }

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages,
    });

    const reply = response.content?.[0]?.text || "Sorry, I could not process that.";
    res.json({ reply });
  } catch (err) {
    console.error("Anthropic API error:", err.message);
    res.status(500).json({ error: "AI service error. Please try again." });
  }
});

// Health check
app.get("/", (req, res) => res.json({ status: "MediGuide API is running ✅" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
