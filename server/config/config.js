// openrouter/free is always the last model, it picks any free model that is available
const extraModels = (process.env.OPENROUTER_MODELS || "")
  .split(",")
  .map((m) => m.trim())
  .filter((m) => m && m !== "openrouter/free");

module.exports = {
  apiKey: process.env.OPENROUTER_API_KEY,
  appUrl: process.env.APP_URL || "",

  models: [...extraModels.slice(0, 2), "openrouter/free"],

  maxHistory: 10,
  maxMessageLength: 4000,
  maxReplyTokens: 2000,
  requestTimeoutMs: 60000,

  // free plan gives around 50 requests per day
  dailyLimit: Number(process.env.DAILY_LIMIT) || 45,
  perMinuteLimit: 10,
};
