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
    const container = document.getElementById("chat-container");

    if (!chatBox || !chatIntro || !container) return;

    if (chatBox.classList.contains("hidden")) {
      chatIntro.classList.add("hidden");

      chatBox.classList.remove("hidden");
      chatBox.classList.add("flex");

      const container = document.getElementById("chat-container");
      container.classList.remove("items-center", "justify-center");
      container.classList.add("items-center", "justify-start");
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
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      const data = await res.json();
      return data.reply;
    } catch {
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
