const config = require("../config/config");

const perUser = new Map();
let today = new Date().toISOString().slice(0, 10);
let usedToday = 0;

function rateLimit(req, res, next) {
  // empty message is handled in the controller
  const message = req.body && req.body.message;
  if (typeof message !== "string" || !message.trim()) return next();

  const now = Date.now();

  // new day, reset counts
  const date = new Date(now).toISOString().slice(0, 10);
  if (date !== today) {
    today = date;
    usedToday = 0;
    perUser.clear();
  }

  if (usedToday >= config.dailyLimit) {
    return res.status(429).json({
      ok: false,
      reply: "Jarvis has reached today's free usage limit. Please try again tomorrow.",
    });
  }

  const ip = req.ip || "unknown";
  const recent = (perUser.get(ip) || []).filter((t) => now - t < 60 * 1000);

  if (recent.length >= config.perMinuteLimit) {
    return res.status(429).json({
      ok: false,
      reply: "You are sending messages too fast. Please wait a minute and try again.",
    });
  }

  recent.push(now);
  perUser.set(ip, recent);
  usedToday += 1;
  next();
}

module.exports = rateLimit;
