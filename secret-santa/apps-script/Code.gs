/**
 * Secret Santa Questionnaire – Google Apps Script backend
 *
 * Receives submissions from the GitHub Pages form, then:
 *   1. Saves the PDF (made in the browser) to a Google Drive folder
 *   2. Adds a row to the "Responses" sheet with every answer
 *   3. Puts an "Open PDF" link to that file in the row
 *
 * Setup: see README.md. In short: paste this into Extensions > Apps Script
 * of your Google Sheet, run setup() once, then Deploy > New deployment > Web app.
 */

const CONFIG = {
  SHEET_NAME: 'Responses',
  PDF_FOLDER_ID: '',                      // optional: paste a Drive folder ID; blank = create one automatically
  PDF_FOLDER_NAME: 'Secret Santa PDFs',
  NOTIFY_EMAIL: '',                       // optional: email address to get each PDF as an attachment
  MAX_PDF_BYTES: 10 * 1024 * 1024
};

// [key, column header, max length] – keys must match FIELDS in app.js
const COLUMNS = [
  ['name', 'Name', 60],
  ['color', 'Color', 200], ['book', 'Book', 200], ['movie', 'Movie', 200], ['animal', 'Animal', 200],
  ['snack', 'Snack / Treat', 200], ['band', 'Band / Artist', 200], ['hobby', 'Hobby / Activity', 200],
  ['store', 'Store', 200], ['season', 'Season', 200], ['tvShow', 'TV Show', 200],
  ['sportsTeam', 'Sports Team', 200], ['magazine', 'Magazine', 200], ['scent', 'Scent', 200],
  ['foodBeverage', 'Food / Beverage', 200],
  ['booksMovies', 'Books or Movies', 40], ['coffeeTea', 'Coffee or Tea', 40],
  ['itemGiftCard', 'Item or Gift Card', 40], ['sweetSavory', 'Sweet Treats or Savory Snacks', 40],
  ['handmadeStore', 'Handmade or Store-Bought', 40], ['practicalFun', 'Practical or Fun', 40],
  ['candlesOils', 'Candles or Essential Oils', 40], ['chocolateCandy', 'Chocolate or Candy', 40],
  ['stationeryTech', 'Stationery or Tech Gadgets', 40], ['neutralsBright', 'Neutrals or Bright Colors', 40],
  ['needMore', 'Things I Need More Of', 300], ['dontNeed', "Things I Don't Need", 300],
  ['allergies', 'Allergies', 300]
];

const HEADERS = ['Timestamp'].concat(COLUMNS.map(c => c[1]), ['PDF']);

/** Run once from the editor to create the sheet/folder and grant permissions. */
function setup() {
  const sheet = getSheet_();
  const folder = getFolder_();
  Logger.log('Sheet ready: ' + sheet.getName());
  Logger.log('PDF folder: ' + folder.getUrl());
}

function doGet() {
  return json_({ ok: true, message: 'Secret Santa endpoint is running.' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.website) return json_({ ok: true }); // honeypot filled → bot, silently ignore

    const a = body.answers || {};
    const name = clean_(a.name, 60);
    if (!name) return json_({ ok: false, error: 'Name is required.' });

    const ts = new Date();
    const stamp = Utilities.formatDate(ts, Session.getScriptTimeZone(), 'yyyy-MM-dd HHmm');
    const fileName = 'Secret Santa - ' + name.replace(/^'/, '').replace(/[\\/:*?"<>|]+/g, '') + ' - ' + stamp + '.pdf';

    // PDF: use the one made in the browser; fall back to a simple server-made PDF
    let blob = null;
    if (body.pdfBase64) {
      const bytes = Utilities.base64Decode(String(body.pdfBase64));
      const isPdf = bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
      if (isPdf && bytes.length <= CONFIG.MAX_PDF_BYTES) blob = Utilities.newBlob(bytes, MimeType.PDF, fileName);
    }
    if (!blob) blob = buildPdf_(a, ts).setName(fileName);

    const file = getFolder_().createFile(blob);

    const sheet = getSheet_();
    const row = [ts].concat(COLUMNS.map(c => clean_(a[c[0]], c[2])), ['']);
    sheet.appendRow(row);
    const r = sheet.getLastRow();
    sheet.getRange(r, HEADERS.length).setRichTextValue(
      SpreadsheetApp.newRichTextValue().setText('Open PDF').setLinkUrl(file.getUrl()).build()
    );

    if (CONFIG.NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: CONFIG.NOTIFY_EMAIL,
        subject: 'New Secret Santa questionnaire: ' + name,
        body: name + ' just filled out the Secret Santa questionnaire.\n\nPDF: ' + file.getUrl(),
        attachments: [file.getBlob()]
      });
    }

    return json_({ ok: true, row: r });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- helpers ---------- */

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold').setBackground('#EF7B73').setFontColor('#ffffff').setWrap(true);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(2);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidths(2, HEADERS.length - 1, 160);
  }
  return sheet;
}

function getFolder_() {
  if (CONFIG.PDF_FOLDER_ID) return DriveApp.getFolderById(CONFIG.PDF_FOLDER_ID);
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty('PDF_FOLDER_ID');
  if (saved) {
    try { return DriveApp.getFolderById(saved); } catch (_) { /* deleted – make a new one */ }
  }
  const folder = DriveApp.createFolder(CONFIG.PDF_FOLDER_NAME);
  props.setProperty('PDF_FOLDER_ID', folder.getId());
  return folder;
}

/** Trim, cap length, and stop answers starting with = + - @ being read as formulas. */
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/\r\n?/g, '\n').trim().slice(0, max || 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Plain backup PDF, used only if the browser could not make one. */
function buildPdf_(a, ts) {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = COLUMNS.slice(1).map(c =>
    '<tr><td style="padding:4px 8px;border:1px solid #EF7B73;font-weight:bold;width:40%">' + esc(c[1]) +
    '</td><td style="padding:4px 8px;border:1px solid #EF7B73">' + esc(a[c[0]]) + '</td></tr>').join('');
  const html =
    '<html><body style="font-family:Arial,sans-serif;color:#3B3434">' +
    '<h1 style="color:#EF7B73;text-align:center;margin:0">Secret Santa Questionnaire</h1>' +
    '<p style="text-align:center"><b>Name:</b> ' + esc(a.name) + '</p>' +
    '<table style="border-collapse:collapse;width:100%;font-size:11px">' + rows + '</table>' +
    '<p style="font-size:9px;color:#8C8282;text-align:center">Submitted ' + esc(ts.toString()) + '</p>' +
    '</body></html>';
  return Utilities.newBlob(html, MimeType.HTML, 'form.html').getAs(MimeType.PDF);
}
