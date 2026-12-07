const { generateResponse } = require("../services/aiService");

exports.handleChat = async (req, res) => {
  const { message, history } = req.body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ ok: false, reply: "Please type a message first." });
  }

  const result = await generateResponse(message.trim(), history);

  res.json(result);
};
