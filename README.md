# HCS – Internal Forms

Internal forms hosted free on **GitHub Pages**. Each form lives in its own folder.

| Form | Folder | Saves to |
|---|---|---|
| Secret Santa Questionnaire | [`secret-santa/`](secret-santa/) | Google Sheet + PDF in Google Drive |

---

## Secret Santa Questionnaire

**How it works**

1. Someone fills out the form at `https://marissa-hcs.github.io/HCS_Internal-Forms/secret-santa/`.
2. Their browser makes a PDF copy of the answers, using the same design as the form.
3. The form sends the answers and the PDF to a Google Apps Script attached to your Google Sheet.
4. The script saves the PDF to a Drive folder and adds a row to the **Responses** tab. The last column of the row holds an **Open PDF** link.
5. The person who filled out the form sees a thank-you message. They don't get a copy of the PDF, which is meant for their Secret Santa.

### Step 1 – Set up the Google Sheet (about 5 minutes)

1. Create a new Google Sheet, for example *Secret Santa 2026*.
2. Open **Extensions → Apps Script**.
3. Delete what's in `Code.gs`, paste in everything from [`secret-santa/apps-script/Code.gs`](secret-santa/apps-script/Code.gs), and click **Save**.
4. *(Optional)* At the top of `Code.gs`:
   - `PDF_FOLDER_ID`: paste the ID of a Drive folder for the PDFs. The ID is the part of the folder's URL after `/folders/`. If you leave this blank, the script creates a folder named **Secret Santa PDFs** for you.
   - `NOTIFY_EMAIL`: an address that should get each PDF by email.
5. Choose **setup** in the function menu and click **Run**. Approve the permissions Google asks for (Sheets and Drive). This creates the **Responses** tab with its headers and the PDF folder.
6. Click **Deploy → New deployment**, click the gear icon, and choose **Web app**:
   - **Execute as:** *Me*
   - **Who has access:** *Anyone*. The form needs this to send answers. If your organisation's Google Workspace doesn't offer this option, ask your Workspace admin.
7. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.

### Step 2 – Connect the form

Open [`secret-santa/config.js`](secret-santa/config.js) and paste the URL in:

```js
window.SS_CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/XXXXXXXX/exec",
  EXCHANGE_DATE: "Wednesday, Dec 23",
  GIFT_BUDGET: "$25"
};
```

You can change `EXCHANGE_DATE` and `GIFT_BUDGET` here at any time. The new values show on both the form and the PDF.

> If `SCRIPT_URL` is empty, the form runs in **demo mode**: nothing is saved.

### Step 3 – Turn on GitHub Pages

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, and click **Save**.
3. After a minute or two the site is live at `https://marissa-hcs.github.io/HCS_Internal-Forms/`. The form is at `…/HCS_Internal-Forms/secret-santa/`.

### Step 4 – Test it

Fill out the form once yourself, then check that:
- a new row appears in **Responses**, and
- its **Open PDF** link opens the PDF in Drive.

### Updating the script later

After you change `Code.gs`, go to **Deploy → Manage deployments**, click the pencil icon, set **Version** to *New version*, and click **Deploy**. The URL stays the same, so `config.js` doesn't need to change.

### Making changes to the form

`secret-santa/index.html` loads its files with a version number, such as `app.js?v=20261215a`. After you edit `app.js`, `styles.css`, `icons.js` or `config.js`, change that number in `index.html` (for example to `20261215b`). Browsers then fetch the new files right away instead of using a cached copy, which can otherwise last up to about 10 minutes.

### Notes

- **Privacy:** the PDFs and the Sheet stay private in your Google Drive. Only you, and anyone you share them with, can open them. The **Open PDF** links work for anyone who has access to the folder.
- **Who can submit:** anyone with the form link can send a response. A hidden spam-trap field discards most bot submissions.
- **Character limits:** Name 60, Favorites 200 each, Specifics 300 each. The script enforces the same limits.
- **Long answers:** on the PDF, long answers shrink their font size to fit their box instead of being cut off. Normal answers fit on one page.

### Files

```
secret-santa/
├── index.html          form page
├── styles.css          design (web form + PDF)
├── app.js              form logic, PDF creation, sending
├── icons.js            holiday border doodles
├── config.js           ← your Apps Script URL, date and budget
├── fonts/              bundled web fonts
├── lib/                html2pdf.js (PDF library)
└── apps-script/Code.gs paste into your Google Sheet's Apps Script
```
