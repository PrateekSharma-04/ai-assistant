window.initHeader = function () {
  const themeBtn = document.getElementById("theme-toggle");

  if (!themeBtn) return;

  themeBtn.innerHTML = '<i data-lucide="sun"></i>';
  lucide.createIcons();

  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {
      themeBtn.innerHTML = '<i data-lucide="moon"></i>';
    } else {
      themeBtn.innerHTML = '<i data-lucide="sun"></i>';
    }

    lucide.createIcons();
  });
};