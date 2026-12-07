# Folio

A cleaner front end for Google Drive, Docs, Sheets, Slides, Forms, PDFs, images and videos, all in one place.

- **One library for everything.** Use Home, Starred and Shared with me, or browse by type: Documents, Spreadsheets, Presentations, Forms, PDFs, Images, Videos and Folders.
- **Grouped by time.** Files are sorted into Today, Yesterday, Previous 7 days and then by month. You can sort by last modified, last opened or name.
- **Quick look.** Click any file and a full preview opens out of its card. You can read Docs, scroll Sheets, page through Slides and play videos without leaving the page. Use ← and → to move between files and `i` to show or hide details.
- **Topics.** Folio sorts your files into topics such as Finance, School, Legal, Design, Sales and Meetings, based on file names and the folders they're in. Words that come up in several file names become topics of their own. Topics live only in Folio. On any topic, **Save to Drive as folder** creates `Folio topics/<topic>` in your Drive, filled with *shortcuts* to those files, so nothing is moved or copied.
- **Built-in document editor.** Click **New document**, or **Edit** on any Google Doc's preview. You get headings, bold, italic, underline and strikethrough, lists, quotes, code blocks, links, alignment and dividers, plus Markdown shortcuts (`#`, `##`, `-`, `1.`, `>`) and Ctrl/⌘ S to save. New documents are saved to Drive as real Google Docs.
- **Command palette.** Press ⌘K / Ctrl K (or `/`) to search names and contents across your Drive or jump to any section.
- **Grid or list**, folder browsing with breadcrumbs, infinite scroll, light and dark themes, and layouts for phones and tablets.
- **Private by design.** It runs only in your browser and has no server. It starts with **read-only** access. Only when you first save a document or a topic folder does Google ask you to let Folio edit files, and Folio only changes what you choose to save.

Until you connect an account, Folio shows a **sample workspace** of made-up files so you can try the interface.

## Run it

You only need a static file server. OAuth doesn't work from `file://`.

```bash
cd folio
```

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Connect your Google account (one-time, about 5 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project (or choose an existing one).
2. In **APIs & Services → Library**, enable the **Google Drive API**.
3. In **APIs & Services → OAuth consent screen**, choose **External**, fill in the app name and your email, add the scope `https://www.googleapis.com/auth/drive.readonly`, and add your own Google account under **Test users**.
4. In **APIs & Services → Credentials**, choose **Create credentials → OAuth client ID → Web application**. Under **Authorized JavaScript origins**, add `http://localhost:5173` (and your real domain if you deploy it).
5. Optional, for saving documents and topic folders: in **Google Auth Platform → Data access**, add the scope `https://www.googleapis.com/auth/drive` as well.
6. Copy the client ID (it ends in `.apps.googleusercontent.com`). Then either:
   - paste it into `config.js` as `clientId`, or
   - click **Connect Google Workspace** in the app and paste it there (it's saved in that browser only).

Because the app stays in "Testing" mode, only the test users you added can sign in. Google shows an "unverified app" notice the first time; that's expected for a personal app. To let anyone sign in, submit the app for Google's verification.

## Notes

- **Previews** use Google's own embedded viewer, so you also need to be signed in to Google in the same browser. If a preview asks you to sign in, allow third-party cookies for `docs.google.com` and `drive.google.com`.
- **Thumbnails** come from Drive's `thumbnailLink`. Files without one show a clean type icon.
- The access token is kept in `sessionStorage` and expires after about an hour, when Folio asks you to connect again. **Sign out** (bottom left) revokes it.
- **Deploying:** any static host works (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Add the deployed origin to your OAuth client's Authorized JavaScript origins.

## Editing existing Google Docs

When you edit an existing Doc, Folio downloads it as HTML, lets you edit it, and uploads it back as the Doc's new content. Text, headings, lists, links and tables come through. **Images, comments, suggestions, headers and footers, and page settings in the original can be lost.** Folio warns you before the first save and offers **Save as copy** instead. It also checks whether someone changed the Doc in Google Docs since you opened it, so you don't overwrite their edits by accident.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell, quick-look window, command palette, setup dialog |
| `styles.css` | All styling, animations, light/dark themes, responsive layout |
| `app.js` | Google sign-in, Drive API calls, rendering, previews, keyboard shortcuts |
| `demo.js` | The sample workspace shown before you connect |
| `config.js` | Your OAuth client ID |
