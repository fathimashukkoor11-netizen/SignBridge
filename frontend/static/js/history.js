/* history.js: the History page. Loads records from /api/history and can clear them. */
(function () {
  "use strict";

  const $ = function (id) { return document.getElementById(id); };
  const api = window.SignBridgeAPI;
  const sb = window.SignBridge;

  const empty = $("history-empty");
  const wrap = $("history-table-wrap");
  const body = $("history-body");
  const clearButton = $("btn-clear-history");
  const errorBox = $("history-error");
  const countText = $("history-count");

  // Timestamps are stored in UTC. The browser shows them in the user's local time.
  function formatTime(iso) {
    const date = new Date(iso);
    return isNaN(date) ? iso : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }

  function cell(text) {
    const td = document.createElement("td");
    td.textContent = text; // textContent keeps stored text from being treated as HTML
    return td;
  }

  function render(data) {
    body.replaceChildren();
    const records = data.records;
    const hasRecords = records.length > 0;

    empty.hidden = hasRecords;
    wrap.hidden = !hasRecords;
    countText.hidden = !hasRecords;
    clearButton.disabled = !hasRecords;
    if (!hasRecords) return;

    records.forEach(function (record) {
      const row = document.createElement("tr");

      const textCell = cell(record.text);
      textCell.className = "history-text";

      const langCell = cell(sb.LANG_NAMES[record.language] || record.language);

      const modeCell = document.createElement("td");
      const tag = document.createElement("span");
      tag.className = "tag " + (record.mode === "demo" ? "tag-demo" : "tag-live");
      tag.textContent = record.mode === "demo" ? "Demo" : "ISL model";
      modeCell.appendChild(tag);

      row.append(textCell, langCell, modeCell, cell(formatTime(record.created_at)));
      body.appendChild(row);
    });

    countText.textContent = records.length < data.total
      ? "Showing the latest " + records.length + " of " + data.total + " records."
      : data.total + (data.total === 1 ? " record." : " records.");
  }

  async function load() {
    errorBox.hidden = true;
    try {
      render(await api.listHistory(100));
    } catch (error) {
      errorBox.textContent = "History could not be loaded. " + error.message;
      errorBox.hidden = false;
    }
  }

  clearButton.addEventListener("click", async function () {
    if (!window.confirm("Delete all recognition history? This cannot be undone.")) return;
    try {
      const result = await api.clearHistory();
      sb.toast(result.deleted + (result.deleted === 1 ? " record deleted." : " records deleted."));
      await load();
    } catch (error) {
      sb.toast(error.message, "error");
    }
  });

  load();
})();
