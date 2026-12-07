window.initChat = function () {
  // chat history for this session
  const history = [];
  const MAX_HISTORY = 10;
  let waiting = false;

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

    if (state === "thinking") statusText.innerText = "Thinking...";
    else if (state === "waking") statusText.innerText = "Waking up the server, this can take up to a minute...";
    else statusText.innerText = "Online";
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function inlineFormat(text) {
    return text
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  }

  // shows the markdown that the model sends (bold, lists, code) as html
  function formatReply(text) {
    const blocks = escapeHtml(text).split(/```/);
    let html = "";

    blocks.forEach((block, i) => {
      if (i % 2 === 1) {
        const code = block.replace(/^[a-zA-Z]*\n/, "");
        html += `<pre><code>${code.trim()}</code></pre>`;
        return;
      }

      let list = null;
      let paragraph = [];

      const closeParagraph = () => {
        if (paragraph.length) html += `<p>${paragraph.join("<br>")}</p>`;
        paragraph = [];
      };
      const closeList = () => {
        if (list) html += `</${list}>`;
        list = null;
      };

      block.split("\n").forEach((line) => {
        const bullet = line.match(/^\s*[-*]\s+(.*)/);
        const number = line.match(/^\s*\d+[.)]\s+(.*)/);
        const heading = line.match(/^\s*#{1,6}\s+(.*)/);

        if (bullet || number) {
          closeParagraph();
          const type = bullet ? "ul" : "ol";
          if (list !== type) {
            closeList();
            html += `<${type}>`;
            list = type;
          }
          html += `<li>${inlineFormat((bullet || number)[1])}</li>`;
        } else if (!line.trim()) {
          closeParagraph();
          closeList();
        } else {
          closeList();
          paragraph.push(heading ? `<strong>${inlineFormat(heading[1])}</strong>` : inlineFormat(line));
        }
      });

      closeParagraph();
      closeList();
    });

    return html;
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
    if (sender === "user") msg.innerText = text;
    else msg.innerHTML = formatReply(text);

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  async function generateResponse(userText) {
    setStatus("thinking");

    // render free server takes time to start
    const wakeTimer = setTimeout(() => setStatus("waking"), 8000);
    const controller = new AbortController();
    const stopTimer = setTimeout(() => controller.abort(), 90000);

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
        body: JSON.stringify({ message: userText, history }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);

      if (data && typeof data.reply === "string") {
        return data;
      }

      throw new Error(`HTTP ${res.status}`);
    } catch (error) {
      console.error("Chat API Error:", error);
      return { ok: false, reply: "Cannot connect to the server. Please try again." };
    } finally {
      clearTimeout(wakeTimer);
      clearTimeout(stopTimer);
    }
  }

  window.handleSend = function (inputText) {
    if (!inputText.trim() || waiting) return;

    waiting = true;
    addMessage(inputText, "user");

    generateResponse(inputText).then((data) => {
      addMessage(data.reply, "bot");
      setStatus("online");
      waiting = false;

      if (data.ok) {
        history.push({ role: "user", content: inputText });
        history.push({ role: "assistant", content: data.reply });
        if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY);
      }
    });
  };
};
