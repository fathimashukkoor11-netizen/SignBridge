/* ui.js: small helpers used on every page.
   1. Remembers the chosen language and keeps all language dropdowns in sync.
   2. Shows short messages (toasts) to the user.
   Other scripts use these through the global object  window.SignBridge. */
(function () {
  "use strict";

  const STORAGE_KEY = "sb_lang";
  const LANG_NAMES = { en: "English", ml: "Malayalam", hi: "Hindi", ta: "Tamil" };

  // localStorage can be blocked (private mode), so every access is wrapped in try/catch.
  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANG_NAMES[saved]) return saved;
    } catch (e) { /* ignore */ }
    return "en";
  }

  function setLang(code) {
    if (!LANG_NAMES[code]) return;
    try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* ignore */ }
    document.querySelectorAll(".js-lang").forEach(function (select) { select.value = code; });
    // Other scripts can listen for this event to react to a language change.
    document.dispatchEvent(new CustomEvent("sb:language", { detail: { lang: code } }));
  }

  let toastTimer = null;
  function toast(message, type) {
    const box = document.getElementById("sb-toast");
    if (!box) return;
    box.textContent = message;
    box.dataset.type = type || "info";
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.hidden = true; }, 5000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const selects = document.querySelectorAll(".js-lang");
    selects.forEach(function (select) {
      select.value = getLang();
      select.addEventListener("change", function () { setLang(select.value); });
    });
  });

  window.SignBridge = { LANG_NAMES: LANG_NAMES, getLang: getLang, setLang: setLang, toast: toast };
})();
