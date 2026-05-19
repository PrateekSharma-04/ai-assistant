const axios = require("axios");

exports.generateResponse = async (message) => {
  try {
    console.log("Calling OpenRouter...");

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "meta-llama/llama-3-8b-instruct",
        messages: [
          {
            role: "system",
            content:
              "You are JARVIS, a smart AI assistant. Be helpful, clear, and concise.",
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
      }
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