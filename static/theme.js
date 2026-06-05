(() => {
  const THEME_KEY = "rebt_theme";
  const root = document.documentElement;

  function getSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (err) {
      return null;
    }
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", resolved);
    root.style.colorScheme = resolved;
    return resolved;
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      // ignore
    }
  }

  const initialTheme = applyTheme(getSavedTheme() || "light");

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;

    toggle.checked = initialTheme === "dark";
    toggle.addEventListener("change", () => {
      const nextTheme = toggle.checked ? "dark" : "light";
      applyTheme(nextTheme);
      saveTheme(nextTheme);
    });
  });
})();
