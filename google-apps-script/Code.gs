/**
 * Вставить в Расширения → Apps Script у таблицы викторины.
 * Развернуть: Deploy → New deployment → Web app.
 * Execute as: Me. Who has access: Anyone.
 * После этого заменить GOOGLE_SCRIPT_URL в js/script.js на новый URL, оканчивающийся на /exec.
 */
var SPREADSHEET_ID = "1P9KuIBFv2PNVz4TXkLHAqk5F0AdTnECyvYMOYtvdw4o";

function doGet(e) {
  var data = readRows_();
  var callback = e && e.parameter && e.parameter.callback;
  var json = JSON.stringify(data);
  if (callback && /^[A-Za-z0-9_]+$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + "(" + json + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ status: "error", message: "bad json" });
  }
  var name = String(body.name || "").replace(/\s+/g, " ").trim().slice(0, 24);
  var score = Number(body.score);
  var total = Number(body.total) || 10;
  if (!name || !isFinite(score) || score < 0 || score > total) {
    return json_({ status: "error", message: "bad input" });
  }
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["name", "score", "total", "created_at"]);
  }
  sheet.appendRow([name, score, total, new Date()]);
  return json_({ status: "success" });
}

function readRows_() {
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
  var values = sheet.getDataRange().getValues();
  var rows = [];
  for (var i = 0; i < values.length; i++) {
    var name = String(values[i][0] || "").trim();
    if (!name || name.toLowerCase() === "name" || name === "Имя") continue;
    var score = Number(values[i][1]);
    if (!isFinite(score)) continue;
    rows.push({
      name: name,
      score: score,
      total: Number(values[i][2]) || 10
    });
  }
  return rows;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
