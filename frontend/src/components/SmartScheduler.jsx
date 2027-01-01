import React, { useState } from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import Button from './Button';

const SmartScheduler = ({ onScheduleAccepted }) => {
  const [chat, setChat] = useState([
    { from: 'bot', text: 'Hi! Want help building your schedule?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const renderMarkdown = (text) => {
    const rawHtml = marked(text);
    return { __html: DOMPurify.sanitize(rawHtml) };
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const newChat = [...chat, { from: 'user', text: input }];
    setChat(newChat);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chatbot/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ prompt: input }),
      });

      const data = await res.json();
      if (data.reply) {
        setChat([...newChat, { from: 'bot', text: data.reply }]);
      } else {
        setChat([...newChat, { from: 'bot', text: 'Sorry, no response.' }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow mt-6">
      <div className="h-64 overflow-y-auto border p-2 mb-2 rounded text-sm space-y-2">
        {chat.map((msg, i) => (
          <div
            key={i}
            className={`mb-1 p-2 rounded ${
              msg.from === 'bot'
                ? 'bg-blue-50 text-left text-gray-800'
                : 'bg-gray-100 text-right text-gray-600'
            }`}
          >
            {msg.from === 'bot' ? (
              <div
                dangerouslySetInnerHTML={renderMarkdown(msg.text)}
                className="prose prose-sm max-w-none"
              />
            ) : (
              <span>{msg.text}</span>
            )}
          </div>
        ))}
      </div>

      <input
        className="w-full border rounded p-2 mb-2"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type your answer..."
        disabled={loading}
      />

      <Button onClick={handleSend} disabled={loading}>
        Send
      </Button>
    </div>
  );
};

export default SmartScheduler;
