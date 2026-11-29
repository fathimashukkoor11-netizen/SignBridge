/* dashboard.js: fills the "Recent history" card with the latest 5 records. */
(function () {
  "use strict";

  const box = document.getElementById("recent-history");
  const sb = window.SignBridge;

  function formatTime(iso) {
    const date = new Date(iso);
    return isNaN(date) ? iso : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }

  window.SignBridgeAPI.listHistory(5).then(function (data) {
    if (!data.records.length) return; // keep the empty state

    const list = document.createElement("ul");
    list.className = "recent-list";
    data.records.forEach(function (record) {
      const item = document.createElement("li");
      const text = document.createElement("span");
      text.className = "recent-text";
      text.textContent = record.text;
      const meta = document.createElement("small");
      meta.textContent = (sb.LANG_NAMES[record.language] || record.language) + " · " + formatTime(record.created_at);
      item.append(text, meta);
      list.appendChild(item);
    });
    box.replaceWith(list);
  }).catch(function () {
    // The dashboard still works without history, so show a quiet message and no popup.
    box.querySelector("p").textContent = "History could not be loaded right now.";
  });
})();
