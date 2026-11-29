/* recognize.js: controls the recognition workspace page.
   Flow:  Run demo recognition -> /api/recognize -> show text -> /api/translate -> show translation.
   showResult() is the single place where a recognition result is displayed, so the
   real ML model (later phases) will use the same function. */
(function () {
  "use strict";

  const $ = function (id) { return document.getElementById(id); };
  const api = window.SignBridgeAPI;
  const sb = window.SignBridge;

  const el = {
    stage: $("stage"), statusText: $("status-text"),
    start: $("btn-start"), stop: $("btn-stop"),
    resultText: $("result-text"), resultNote: $("result-note"),
    confValue: $("conf-value"), confBar: $("conf-bar"),
    translated: $("translated-text"), modeTag: $("mode-tag"),
    demo: $("btn-demo"), speak: $("btn-speak"), clear: $("btn-clear"), reset: $("btn-reset")
  };
  const progress = el.confBar.parentElement;

  const EMPTY_RESULT = "No gesture recognised yet";
  const EMPTY_TRANSLATION = "Translated text will appear here.";
  const STATUS_LABELS = { off: "Camera off", loading: "Starting camera", on: "Camera on", error: "Camera error" };

  // current.lang is the language that current.translated is written in.
  let current = { text: "", translated: "", lang: "en" };
  let translateRequest = 0; // lets us ignore old replies if the user changes language quickly

  /* ----- Backend status (is it demo mode or a real model?) ----- */
  api.status().then(function (info) {
    if (info.is_demo) {
      el.modeTag.textContent = "Demo mode";
      el.modeTag.className = "tag tag-demo";
    } else {
      el.modeTag.textContent = "ISL model";
      el.modeTag.className = "tag tag-live";
    }
  }).catch(function (error) {
    el.modeTag.textContent = "Server not reachable";
    el.modeTag.className = "tag tag-planned";
    sb.toast(error.message, "error");
  });

  /* ----- Camera state ----- */
  document.addEventListener("sb:camera", function (event) {
    const state = event.detail.state;
    el.stage.dataset.state = state;
    el.statusText.textContent = STATUS_LABELS[state] || "Camera off";
    el.start.disabled = (state === "on" || state === "loading");
    el.stop.disabled = (state !== "on");
    if (state === "error") sb.toast(event.detail.message, "error");
  });
  el.start.addEventListener("click", function () { window.SignBridgeCamera.start(); });
  el.stop.addEventListener("click", function () { window.SignBridgeCamera.stop(); });

  /* ----- Display helpers ----- */
  function setConfidence(value) {
    if (typeof value === "number") {
      const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
      el.confValue.textContent = pct + "%";
      el.confBar.style.width = pct + "%";
      progress.setAttribute("aria-valuenow", pct);
    } else {
      el.confValue.textContent = "Not available in demo mode";
      el.confBar.style.width = "0%";
      progress.setAttribute("aria-valuenow", 0);
    }
  }

  function renderTranslation(message, isPlaceholder) {
    el.translated.textContent = message;
    el.translated.classList.toggle("is-empty", !!isPlaceholder);
  }

  // The Communicate page reads this to show the signer's latest text.
  function persist() {
    try {
      if (current.text) sessionStorage.setItem("sb_last", JSON.stringify(current));
      else sessionStorage.removeItem("sb_last");
    } catch (e) { /* ignore */ }
  }

  /* showResult({ text, confidence (0 to 1 or null), isDemo }) */
  function showResult(result) {
    translateRequest++; // cancel any translation still in progress
    current = { text: result.text || "", translated: "", lang: sb.getLang() };

    el.resultText.textContent = current.text || EMPTY_RESULT;
    el.resultText.classList.toggle("is-empty", !current.text);
    el.resultNote.hidden = !(current.text && result.isDemo);
    renderTranslation(EMPTY_TRANSLATION, true);
    setConfidence(result.confidence);

    el.clear.disabled = !current.text;
    el.speak.disabled = !current.text;
    persist();
  }

  /* ----- Translation via the backend ----- */
  async function translateCurrent() {
    if (!current.text) return;
    const lang = sb.getLang();
    const requestId = ++translateRequest;
    current.translated = "";
    current.lang = lang;
    renderTranslation("Translating...", true);

    try {
      const reply = await api.translate(current.text, lang);
      if (requestId !== translateRequest) return; // a newer request replaced this one
      if (reply.found) {
        current.translated = reply.translated;
        renderTranslation(reply.translated, false);
      } else {
        renderTranslation(reply.message || "No translation is available for this phrase.", true);
      }
    } catch (error) {
      if (requestId !== translateRequest) return;
      renderTranslation("Translation failed. Try again.", true);
      sb.toast(error.message, "error");
    }
    persist();
  }

  // Re-translate when the language dropdown changes.
  document.addEventListener("sb:language", translateCurrent);

  /* ----- Save to history (stored in the SQLite database by the backend) ----- */
  async function saveToHistory(result) {
    try {
      await api.addHistory({ text: result.text, language: current.lang, mode: result.mode });
    } catch (error) {
      sb.toast("Recognised, but it could not be saved to history. " + error.message, "error");
    }
  }

  /* ----- Buttons ----- */
  el.demo.addEventListener("click", async function () {
    el.demo.disabled = true;
    try {
      const result = await api.recognize();
      showResult({ text: result.text, confidence: result.confidence, isDemo: result.is_demo });
      await translateCurrent();
      await saveToHistory(result);
    } catch (error) {
      sb.toast(error.message, "error");
    } finally {
      el.demo.disabled = false;
    }
  });

  el.clear.addEventListener("click", function () { showResult({ text: "" }); });

  el.reset.addEventListener("click", function () {
    window.SignBridgeCamera.stop();
    showResult({ text: "" });
    sb.setLang("en");
    sb.toast("Workspace reset.");
  });

  el.speak.addEventListener("click", function () {
    if (current.translated) {
      window.SignBridgeSpeech.speak(current.translated, current.lang);
    } else if (current.lang === "en") {
      window.SignBridgeSpeech.speak(current.text, "en");
    } else {
      // Never read English text with a Malayalam, Hindi or Tamil voice: it would sound wrong.
      sb.toast("There is no translation in the selected language to speak. Switch to English or run another phrase.", "error");
    }
  });
})();
