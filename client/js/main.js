window.addEventListener("load", () => {
  const btn = document.getElementById("theme-toggle");

  if (!btn) return;

  // Default icon (dark theme → show sun)
  btn.innerHTML = '<i data-lucide="sun"></i>';
  lucide.createIcons();

  btn.addEventListener("click", () => {
    document.body.classList.toggle("light");

    // Change icon based on theme
    if (document.body.classList.contains("light")) {
      btn.innerHTML = '<i data-lucide="moon"></i>';
    } else {
      btn.innerHTML = '<i data-lucide="sun"></i>';
    }

    lucide.createIcons();
  });
});