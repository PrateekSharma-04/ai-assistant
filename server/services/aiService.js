const axios = require("axios");
const config = require("../config/config");

const SYSTEM_PROMPT =
  "You are JARVIS, a smart personal AI assistant. Your name is JARVIS. Always identify yourself as JARVIS. " +
  "Never identify yourself as another AI assistant or model. Be helpful, clear, concise, and professional.";

function errorMessage(status) {
  if (status === 401) return "Jarvis is not set up correctly right now. Please try again later.";
  if (status === 402) return "Jarvis has run out of free AI credits for now. Please try again later.";
  if (status === 429) return "Jarvis is getting too many requests right now. Please try again in a little while.";
  if (status >= 500) return "The AI service is having trouble. Please try again in a minute.";
  return "Jarvis could not get an answer this time. Please try again.";
}

// only keep user/assistant messages and the last few
function cleanHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .slice(-config.maxHistory)
    .map((m) => ({ role: m.role, content: m.content.slice(0, config.maxMessageLength) }));
}

exports.generateResponse = async (message, history = []) => {
  if (!config.apiKey) {
    console.error("OPENROUTER_API_KEY is missing");
    return { ok: false, reply: "Jarvis is not set up correctly right now. Please try again later." };
  }

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...cleanHistory(history),
    { role: "user", content: message.slice(0, config.maxMessageLength) },
  ];

  let result = await callOpenRouter(config.models, messages);

  // a model from OPENROUTER_MODELS may not exist anymore, try again with only openrouter/free
  if (result.badModel && config.models.length > 1) {
    console.error("Model list not valid, trying openrouter/free only");
    result = await callOpenRouter(["openrouter/free"], messages);
  }

  return { ok: result.ok, reply: result.reply };
};

async function callOpenRouter(models, messages) {
  const body = {
    model: models[0],
    models,
    messages,
    max_tokens: config.maxReplyTokens,
    // some free models "think" before answering, keep that short so the answer is not cut
    reasoning: { effort: "low", exclude: true },
  };

  try {
    const started = Date.now();

    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", body, {
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        ...(config.appUrl ? { "HTTP-Referer": config.appUrl } : {}),
        "X-Title": "Jarvis AI Assistant",
      },
      timeout: config.requestTimeoutMs,
    });

    const choice = response.data?.choices?.[0];
    const reply = choice?.message?.content?.trim();
    console.log(`OpenRouter replied using ${response.data?.model} in ${Date.now() - started} ms (${choice?.finish_reason})`);

    if (!reply) {
      return { ok: false, reply: "Jarvis got an empty answer. Please ask again." };
    }

    if (choice?.finish_reason === "length") {
      return { ok: true, reply: reply + "\n\n(Answer was cut short, ask me to continue.)" };
    }

    return { ok: true, reply };
  } catch (error) {
    const status = error.response?.status;

    console.error("OpenRouter error:", status || error.code || error.message);
    if (error.response?.data) {
      console.error("Details:", JSON.stringify(error.response.data));
    }

    if (error.code === "ECONNABORTED") {
      return { ok: false, reply: "The AI took too long to answer. Please try again." };
    }

    const badModel = (status === 400 || status === 404) &&
      /model/i.test(error.response?.data?.error?.message || "");

    return { ok: false, badModel, reply: errorMessage(status) };
  }
}