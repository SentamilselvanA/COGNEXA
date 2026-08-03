const pool = require('../config/database');
const { aiAssistantChat } = require('../services/groqService');

const chat = async (req, res) => {
  const { message, context, chatId } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Message is required' });

  let history = [];
  let currentChatId = chatId;

  if (chatId) {
    const existing = await pool.query(
      `SELECT * FROM ai_chat_history WHERE id=$1 AND user_id=$2`,
      [chatId, req.user.id]
    );
    if (existing.rows.length > 0) history = existing.rows[0].messages;
  }

  const aiResponse = await aiAssistantChat({
    messages: history,
    userMessage: message,
    context,
  });

  const updatedMessages = [
    ...history,
    { role: 'user', content: message },
    { role: 'assistant', content: aiResponse },
  ];

  if (currentChatId) {
    await pool.query(
      `UPDATE ai_chat_history SET messages=$1, updated_at=NOW() WHERE id=$2`,
      [JSON.stringify(updatedMessages), currentChatId]
    );
  } else {
    const result = await pool.query(
      `INSERT INTO ai_chat_history (user_id, messages, context) VALUES ($1, $2, $3) RETURNING id`,
      [req.user.id, JSON.stringify(updatedMessages), context || 'general']
    );
    currentChatId = result.rows[0].id;
  }

  res.json({ response: aiResponse, chatId: currentChatId });
};

const getChatHistory = async (req, res) => {
  const result = await pool.query(
    `SELECT id, context, messages, created_at FROM ai_chat_history
     WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 10`,
    [req.user.id]
  );
  res.json(result.rows);
};

module.exports = { chat, getChatHistory };
