/* api.js: the only file that talks to the Flask backend.
   Pages call SignBridgeAPI.recognize(), .translate() and so on, and never use
   fetch() directly. If an endpoint changes, you fix it here, in one place. */
(function () {
  "use strict";

  // Sends a request and returns the parsed JSON. Throws an Error with a readable message on failure.
  async function request(url, options) {
    let response;
    try {
      response = await fetch(url, options);
    } catch (error) {
      throw new Error("Cannot reach the SignBridge server. Check that it is still running.");
    }
    let data = null;
    try { data = await response.json(); } catch (error) { /* the reply was not JSON */ }
    if (!response.ok) {
      throw new Error((data && data.error) || "The request failed (" + response.status + ").");
    }
    return data;
  }

  function post(url, body) {
    return request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    });
  }

  window.SignBridgeAPI = {
    status: function () { return request("/api/status"); },
    recognize: function () { return post("/api/recognize", {}); },
    translate: function (text, target) { return post("/api/translate", { text: text, target: target }); },
    listHistory: function (limit) { return request("/api/history?limit=" + (limit || 50)); },
    addHistory: function (record) { return post("/api/history", record); },
    clearHistory: function () { return request("/api/history", { method: "DELETE" }); }
  };
})();
