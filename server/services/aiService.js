const axios = require("axios");

exports.generateResponse = async (message) => {
  try {
    console.log("Calling OpenRouter...");

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "minimax/minimax-m2.7:free",
        messages: [
          {
            role: "system",
            content:
              "You are JARVIS, a smart personal AI assistant. Your name is JARVIS. Always identify yourself as JARVIS. Never identify yourself as another AI assistant or model. Be helpful, clear, concise, and professional.",
          },
          {
            role: "user",
            content: message,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      },
    );

    const reply = response.data.choices[0].message.content;

    console.log("OpenRouter responded");

    return reply;
  } catch (error) {
    console.error("OpenRouter Error:", error.message);

    if (error.response) {
      console.error("Response data:", error.response.data);
    }

    return "AI service error. Try again.";
  }
};
