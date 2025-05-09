const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.API_KEY);

let chat = null;

// Initial system prompt to condition the AI behavior
const initialHistory = [
  {
    role: "user",
    parts: [
      {
        text: `
You are an assistant that helps university students build their class schedule.

Always:
- Ask for class name, building name, days (e.g. MWF), and time (e.g. 08:30)
- Keep asking for more classes until the user says "I'm done"
- Once the user says "I'm done", format a complete, clean weekly schedule from all given data
- Do not answer off-topic questions
        `.trim(),
      },
    ],
  },
  {
    role: "model",
    parts: [
      {
        text: "Hi! Let's start building your class schedule. What’s your first class?",
      },
    ],
  },
];

router.post('/api/chatbot/ask', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

    // Create a persistent chat session once
    if (!chat) {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      chat = model.startChat({
        history: initialHistory,
        generationConfig: {
          maxOutputTokens: 1024,
        },
      });
    }

    const result = await chat.sendMessage(prompt);
    const response = await result.response;
    const text = await response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

module.exports = router;
