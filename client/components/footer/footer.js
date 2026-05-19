window.initFooter = function () {
  const input = document.getElementById("user-input");
  const btn = document.getElementById("send-btn");

  if (!btn || !input) return;

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    if (typeof handleSend === "function") {
      handleSend(text);
    }

    input.value = "";
  }

  btn.addEventListener("click", sendMessage);

  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
};