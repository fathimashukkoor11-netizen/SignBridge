/* camera.js: opens and closes the webcam using the browser's getUserMedia API.
   It does not recognise anything. It only reports its state through the
   "sb:camera" event, so the page (and later the ML pipeline) can react.
   States: "off", "loading", "on", "error". */
(function () {
  "use strict";

  const video = document.getElementById("video");
  let stream = null;

  function emit(state, message) {
    document.dispatchEvent(new CustomEvent("sb:camera", { detail: { state: state, message: message || "" } }));
  }

  // Turn browser error names into messages a user can act on.
  function explain(error) {
    switch (error && error.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Camera permission was blocked. Allow camera access in your browser's address bar, then press Start camera again.";
      case "NotFoundError":
      case "OverconstrainedError":
        return "No camera was found. Connect a webcam and try again.";
      case "NotReadableError":
        return "The camera is being used by another app. Close it and try again.";
      default:
        return "The camera could not be started. Try reloading the page.";
    }
  }

  async function start() {
    if (stream) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      emit("error", "This browser cannot access the camera. Open the app at http://127.0.0.1:5000 in Chrome, Edge or Firefox.");
      return;
    }
    emit("loading");
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false
      });
      video.srcObject = stream;
      await video.play().catch(function () { /* autoplay is allowed for muted video */ });
      emit("on");
    } catch (error) {
      stream = null;
      emit("error", explain(error));
    }
  }

  function stop() {
    if (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }
    video.srcObject = null;
    emit("off");
  }

  // Release the camera light if the user leaves the page.
  window.addEventListener("pagehide", function () { if (stream) stop(); });

  // Future phases will use getVideo() to read frames for MediaPipe.
  window.SignBridgeCamera = { start: start, stop: stop, isActive: function () { return !!stream; }, getVideo: function () { return video; } };
})();
