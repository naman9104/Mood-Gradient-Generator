import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

const GROQ_API_KEY = process.env.GROQ_API_KEY || null;
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"; 
// (yah endpoint docs me “/openai/v1/chat/completions” hai for Groq) :contentReference[oaicite:1]{index=1}

app.post("/generate-quote", async (req, res) => {
  const { mood } = req.body || {};
  if (!mood) return res.status(400).json({ error: "Missing mood" });

  if (!GROQ_API_KEY) {
    return res.status(501).json({ error: "No API key configured for Groq" });
  }

const system = `You are a creative assistant. Produce one unique short motivational sentence for the given mood. Make it completly different every time.`;
const user = `Mood: ${mood}. Output a new, short motivational quote (<=20 words) that feels fresh and creative.`;


  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // ya koi valid model id Groq ke docs me se
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        max_tokens: 40,
        temperature: 0.9
      })
    });

    if (!response.ok) {
      const txt = await response.text();
      console.error("Groq API error:", response.status, txt);
      return res.status(500).json({ error: "Groq API call failed" });
    }

    const data = await response.json();
    const quote = data.choices?.[0]?.message?.content?.trim();
    return res.json({ quote });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
