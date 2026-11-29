/* speech.js: text-to-speech using the browser's built-in Web Speech API.
   No API key and no server needed. Which languages work depends on the voices
   installed on the user's device, so we check for a voice before speaking. */
(function () {
  "use strict";

  const LOCALES = { en: "en-IN", ml: "ml-IN", hi: "hi-IN", ta: "ta-IN" };

  function supported() {
    return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  // Some browsers load voices a moment after the page opens, so we wait briefly.
  function loadVoices() {
    return new Promise(function (resolve) {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length) return resolve(voices);
      const timer = setTimeout(function () { resolve(window.speechSynthesis.getVoices()); }, 1000);
      window.speechSynthesis.addEventListener("voiceschanged", function () {
        clearTimeout(timer);
        resolve(window.speechSynthesis.getVoices());
      }, { once: true });
    });
  }

  function findVoice(voices, lang) {
    const exact = LOCALES[lang].toLowerCase();
    return voices.find(function (v) { return v.lang.toLowerCase().replace("_", "-") === exact; }) ||
           voices.find(function (v) { return v.lang.toLowerCase().startsWith(lang); });
  }

  /* speak(text, "ml") reads the text aloud. Returns true if speech started. */
  async function speak(text, lang) {
    const message = (text || "").trim();
    if (!message) return false;
    if (!supported()) {
      window.SignBridge.toast("This browser does not support speech. Try Chrome or Edge.", "error");
      return false;
    }
    const code = LOCALES[lang] ? lang : "en";
    const voices = await loadVoices();
    const voice = findVoice(voices, code);

    if (!voice && code !== "en") {
      const name = window.SignBridge.LANG_NAMES[code];
      window.SignBridge.toast("No " + name + " voice was found on this device. Install one in your system's speech settings, or try Chrome or Edge.", "error");
      return false;
    }

    window.speechSynthesis.cancel(); // stop anything already playing
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = LOCALES[code];
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  window.SignBridgeSpeech = { speak: speak, supported: supported };
})();
