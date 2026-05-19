async function loadComponent(id, file) {
  const res = await fetch(file);
  const data = await res.text();
  document.getElementById(id).innerHTML = data;

  if (window.lucide) lucide.createIcons();
}

// INIT ORDER (IMPORTANT)
async function initApp() {
  await loadComponent("header", "./components/header/header.html");
  await loadComponent("chat", "./components/chat/chat.html");
  await loadComponent("footer", "./components/footer/footer.html");

  setTimeout(() => {
    if (window.initHeader) initHeader();
    if (window.initChat) initChat();
    if (window.initFooter) initFooter();
  }, 0);
}

initApp();