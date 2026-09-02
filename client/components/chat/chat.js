window.initChat = function () {
  function getElements() {
    return {
      chatBox: document.getElementById("chat-box"),
      chatIntro: document.getElementById("chat-intro"),
      statusText: document.querySelector("header span:last-child"),
    };
  }

  function setStatus(state) {
    const { statusText } = getElements();
    if (!statusText) return;

    statusText.innerText = state === "thinking" ? "Thinking..." : "Online";
  }

  function addMessage(text, sender) {
    const { chatBox, chatIntro } = getElements();

    if (!chatBox || !chatIntro) return;

    if (chatBox.classList.contains("hidden")) {
      chatIntro.classList.add("hidden");

      chatBox.classList.remove("hidden");
      chatBox.classList.add("flex");
    }

    const msg = document.createElement("div");
    msg.className = sender === "user" ? "user-msg" : "bot-msg";
    msg.innerText = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  async function generateResponse(userText) {
    setStatus("thinking");

    try {
      const API_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : "";

      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      return data.reply;
    } catch (error) {
      console.error("Chat API Error:", error);
      return "Cannot connect to server";
    }
  }

  window.handleSend = function (inputText) {
    console.log("handleSend working");

    if (!inputText.trim()) return;

    addMessage(inputText, "user");

    generateResponse(inputText).then((response) => {
      addMessage(response, "bot");
      setStatus("online");
    });
  };
};
