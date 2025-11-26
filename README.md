# DL Logistic Solutions - Digital Consignment Note

This system digitizes the consignment note process, allowing you to fill forms via a web interface, save data to Google Sheets, and generate PDFs.

## Setup Instructions

### 1. Google Sheets & Apps Script Setup
1. Go to [Google Sheets](https://sheets.google.com) and create a new sheet.
2. Go to **Extensions > Apps Script**.
3. Delete any code in `Code.gs` and copy the content of `Code.gs` from this project.
4. Create a new HTML file in Apps Script named `pdf-template.html` and copy the content of `pdf-template.html` from this project.
5. Click **Save**.
6. Run the `setup` function once to initialize the sheet headers.
7. Click **Deploy > New Deployment**.
   - Select type: **Web app**.
   - Description: "Consignment Note v1".
   - Execute as: **Me**.
   - Who has access: **Anyone** (or "Anyone with Google account" if internal).
8. Copy the **Web App URL**.

### 2. Web Form Setup
1. Open `script.js` in this project.
2. Find the line: `const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';`
3. Replace the placeholder with your copied **Web App URL**.
4. Save the file.

### 3. Usage
- Open `index.html` in any web browser (Chrome, Edge, Mobile).
- Fill out the form.
- Click **Submit & Generate PDF**.
- The data will be saved to your Google Sheet, and a PDF link will be provided.
- You can also use the **Print Form** button to print the filled form directly to PDF using your browser's print dialog.

## Files
- `index.html`: The main entry point (Web Form).
- `style.css`: Styling to match the original branding.
- `script.js`: Logic for calculations and submission.
- `Code.gs`: Backend logic for Google Apps Script.
- `pdf-template.html`: Template for the generated PDF.

## Hosting on GitHub Pages (Optional)

To make the form accessible to others via a public link:

1.  **Create a Repository**:
    - Go to [GitHub.com](https://github.com) and sign in.
    - Click the **+** icon (top right) > **New repository**.
    - Name it (e.g., `consignment-note`).
    - Check **Public**.
    - Click **Create repository**.

2.  **Upload Files**:
    - Click the link **uploading an existing file**.
    - Drag and drop `index.html`, `style.css`, and `script.js` into the box.
    - Click **Commit changes**.

3.  **Enable GitHub Pages**:
    - Go to the repository **Settings** tab.
    - Click **Pages** (on the left sidebar).
    - Under **Branch**, select `main` (or `master`) and click **Save**.
    - Wait a minute, and refresh. You will see your live URL (e.g., `https://yourusername.github.io/consignment-note/`).

4.  **Share**: Send this URL to anyone who needs to use the form.
