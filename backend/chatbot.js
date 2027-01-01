const express = require('express');
const rateLimit = require('express-rate-limit');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authenticate = require('./middleware/auth');

const router = express.Router();
const genAI = process.env.API_KEY ? new GoogleGenerativeAI(process.env.API_KEY) : null;
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const MAX_PROMPT = 1000;
const IDLE_MS = 30 * 60 * 1000;

// One private conversation per user
const chats = new Map();

const initialHistory = [
  {
    role: 'user',
    parts: [{
      text: `You are an assistant that helps university students build their class schedule.

Always:
- Ask for class name, building name, days (e.g. MWF), and time (e.g. 08:30)
- Keep asking for more classes until the user says "I'm done"
- Once the user says "I'm done", format a complete, clean weekly schedule from all given data
- Do not answer off-topic questions`,
    }],
  },
  {
    role: 'model',
    parts: [{ text: "Hi! Let's start building your class schedule. What's your first class?" }],
  },
];

function getChat(userId) {
  const now = Date.now();
  for (const [id, entry] of chats) {
    if (now - entry.lastUsed > IDLE_MS) chats.delete(id);
  }
  if (!chats.has(userId)) {
    const model = genAI.getGenerativeModel({ model: MODEL });
    chats.set(userId, {
      chat: model.startChat({ history: initialHistory, generationConfig: { maxOutputTokens: 1024 } }),
    });
  }
  const entry = chats.get(userId);
  entry.lastUsed = now;
  return entry.chat;
}

const limiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: { error: 'Too many messages, try again in a minute' } });

router.post('/api/chatbot/ask', limiter, authenticate, async (req, res) => {
  const { prompt } = req.body;
  if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Missing prompt' });
  if (prompt.length > MAX_PROMPT) return res.status(400).json({ error: 'Prompt too long' });
  if (!genAI) return res.status(503).json({ error: 'Chatbot is not configured' });

  try {
    const result = await getChat(req.user.id).sendMessage(prompt);
    res.json({ reply: result.response.text() });
  } catch (error) {
    console.error('Chatbot error:', error.message);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

module.exports = router;
