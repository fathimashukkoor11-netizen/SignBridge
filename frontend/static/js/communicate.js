/* communicate.js: the two-way conversation page.
   Left: the signer's latest recognised text (saved by recognize.js in sessionStorage).
   Right: the other person types a reply, which is shown in large text and can be spoken. */
(function () {
  "use strict";

  const $ = function (id) { return document.getElementById(id); };
  const signerText = $("signer-text");
  const signerBox = $("signer-translated-box");
  const signerLabel = $("signer-translated-label");
  const signerTranslated = $("signer-translated");
  const speakSigner = $("btn-speak-signer");
  const input = $("reply-input");
  const count = $("reply-count");
  const send = $("btn-send");
  const thread = $("thread");
  const threadEmpty = $("thread-empty");
  const clearThread = $("btn-clear-thread");

  const SIGNER_EMPTY = "No recognised text yet. Recognise a gesture in the workspace and it will show here.";

  /* ----- Signer side ----- */
  let signer = null;
  try { signer = JSON.parse(sessionStorage.getItem("sb_last") || "null"); } catch (e) { signer = null; }

  if (signer && signer.text) {
    signerText.textContent = signer.text;
    signerText.classList.remove("is-empty");
    speakSigner.disabled = false;
    if (signer.translated && signer.lang !== "en") {
      signerLabel.textContent = "In " + window.SignBridge.LANG_NAMES[signer.lang];
      signerTranslated.textContent = signer.translated;
      signerBox.hidden = false;
    }
  } else {
    signerText.textContent = SIGNER_EMPTY;
  }

  speakSigner.addEventListener("click", function () {
    // Speak the translation in its own language when there is one, otherwise the English text.
    if (signer.translated && signer.lang !== "en") {
      window.SignBridgeSpeech.speak(signer.translated, signer.lang);
    } else {
      window.SignBridgeSpeech.speak(signer.text, "en");
    }
  });

  /* ----- Reply side ----- */
  function updateInputState() {
    count.textContent = input.value.length + " / 500";
    send.disabled = input.value.trim().length === 0;
  }
  input.addEventListener("input", updateInputState);

  // Ctrl+Enter (or Cmd+Enter) sends, so keyboard users do not need the mouse.
  input.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !send.disabled) addReply();
  });
  send.addEventListener("click", addReply);

  function addReply() {
    const text = input.value.trim();
    if (!text) return;
    const lang = window.SignBridge.getLang(); // the language the reply was typed in

    // Build the elements with textContent (never innerHTML for typed text) so it cannot inject HTML.
    const item = document.createElement("div");
    item.className = "thread-item";

    const p = document.createElement("p");
    p.className = "thread-text";
    p.textContent = text;

    const meta = document.createElement("div");
    meta.className = "thread-meta";
    const time = document.createElement("span");
    time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-sb-outline btn-sm";
    button.innerHTML = '<i class="bi bi-volume-up me-1" aria-hidden="true"></i>Speak';
    button.addEventListener("click", function () { window.SignBridgeSpeech.speak(text, lang); });

    meta.append(time, button);
    item.append(p, meta);
    thread.appendChild(item);
    thread.scrollTop = thread.scrollHeight;

    threadEmpty.hidden = true;
    clearThread.disabled = false;
    input.value = "";
    updateInputState();
    input.focus();
  }

  clearThread.addEventListener("click", function () {
    thread.querySelectorAll(".thread-item").forEach(function (node) { node.remove(); });
    threadEmpty.hidden = false;
    clearThread.disabled = true;
  });

  updateInputState();
})();
