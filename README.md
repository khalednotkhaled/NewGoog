# Folio

A cleaner front end for Google Drive, Docs, Sheets, Slides, Forms, PDFs, images and videos, all in one place.

- **One library for everything.** Use Home, Starred and Shared with me, or browse by type: Documents, Spreadsheets, Presentations, Forms, PDFs, Images, Videos and Folders.
- **Grouped by time.** Files are sorted into Today, Yesterday, Previous 7 days and then by month. You can sort by last modified, last opened or name.
- **Quick look.** Click any file and a full preview opens out of its card. You can read Docs, scroll Sheets, page through Slides and play videos without leaving the page. Use ← and → to move between files and `i` to show or hide details.
- **Topics.** Folio sorts your files into topics such as Finance, School, Legal, Design, Sales and Meetings, based on file names and the folders they're in. Words that come up in several file names become topics of their own. Topics live only in Folio. On any topic, **Save to Drive as folder** creates `Folio topics/<topic>` in your Drive, filled with *shortcuts* to those files, so nothing is moved or copied.
- **Several Google accounts at once.** Connect a personal and a school account (or more) and switch between them from the menu at the top left, or pick **All accounts** to see everything together. A coloured dot shows which account a file belongs to. Previews and **Open** links use the right account automatically.
- **Google Classroom.** See every class, what's due soon and what's missing, assignments with their attached files, class materials grouped by topic, and announcements. Click an attachment to preview it, or **Start a doc for this** to open a pre-filled document. Upcoming work also shows on Home. Folio only reads Classroom; it can't submit work or post.
- **Create anything.** The **New** menu (or press `N`) creates Documents and Spreadsheets in Folio, blank Google Slides, Forms and Drawings, and uploads files. There are templates for an MLA essay, a lab report, Cornell notes, meeting notes, a project plan and a résumé, plus a budget, a grade tracker and a study schedule.
- **Spreadsheet editor.** A grid with formulas (`SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `COUNTIF`, `SUMIF`, `IF`, `ROUND` and more, with cell ranges like `B2:B9`), a formula bar, range selection with a live sum/average/count, and paste from Excel or Sheets. It saves as a real Google Sheet.
- **Upload by drag and drop** anywhere on the page, with a progress tray. Files go into the folder you're viewing.
- **File actions** in every preview: star, rename, download (Docs, Sheets and Slides as PDF, Word, Excel, PowerPoint or CSV), copy link, and move to trash with **Undo**.
- **Largest files** lists what's using your storage, biggest first. **Focus mode** in the document editor hides everything except your writing. Press `?` for all keyboard shortcuts.
- **Built-in document editor.** Click **New → Document**, or **Edit** on any Google Doc's preview. You get headings, bold, italic, underline and strikethrough, lists, quotes, code blocks, links, alignment and dividers, plus Markdown shortcuts (`#`, `##`, `-`, `1.`, `>`) and Ctrl/⌘ S to save. New documents are saved to Drive as real Google Docs.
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
5. Optional, for saving documents, spreadsheets, uploads and topic folders: in **Google Auth Platform → Data access**, add the scope `https://www.googleapis.com/auth/drive` as well.
6. Optional, for Google Classroom: in **APIs & Services → Library**, enable the **Google Classroom API**. Then in **Data access**, add these scopes:
   - `https://www.googleapis.com/auth/classroom.courses.readonly`
   - `https://www.googleapis.com/auth/classroom.coursework.me.readonly`
   - `https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly`
   - `https://www.googleapis.com/auth/classroom.announcements.readonly`
   - `https://www.googleapis.com/auth/classroom.topics.readonly`
7. Copy the client ID (it ends in `.apps.googleusercontent.com`). Then either:
   - paste it into `config.js` as `clientId`, or
   - click **Connect Google Workspace** in the app and paste it there (it's saved in that browser only).

Because the app stays in "Testing" mode, only the test users you added can sign in, so **add every account you want to connect (for example your school account) under Test users**. Google shows an "unverified app" notice the first time; that's expected for a personal app. To let anyone sign in, submit the app for Google's verification.

## Multiple accounts and school accounts

Click **Add a Google account** (bottom left, or in the account menu) and pick another account in Google's window. Each account gets its own colour. Google sessions last about an hour; when one expires, Folio shows **Reconnect** next to that account.

**School accounts:** many schools only allow apps their IT admin has approved. If Google says the app is blocked or needs admin approval, Folio can't get around that. Ask your school's IT team to allow it, or use Folio with your personal account. To see Classroom, open **Classroom** in the sidebar and click **Connect Classroom** for the school account.

## Notes

- **Previews** use Google's own embedded viewer, so you also need to be signed in to Google in the same browser. If a preview asks you to sign in, allow third-party cookies for `docs.google.com` and `drive.google.com`.
- **Thumbnails** come from Drive's `thumbnailLink`. Files without one show a clean type icon.
- Access tokens are kept in `sessionStorage` and expire after about an hour. The list of connected accounts (names and emails only) is remembered in `localStorage` so you can reconnect quickly. **Sign out** in the account menu revokes that account's token and forgets it.
- **Spreadsheets:** opening an existing Google Sheet in Folio loads the first tab's values (not its formulas or formatting), so saving creates a new copy instead of overwriting the original. New spreadsheets you make in Folio save with their formulas.
- **Deploying:** any static host works (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Add the deployed origin to your OAuth client's Authorized JavaScript origins.

## Editing existing Google Docs

When you edit an existing Doc, Folio downloads it as HTML, lets you edit it, and uploads it back as the Doc's new content. Text, headings, lists, links and tables come through. **Images, comments, suggestions, headers and footers, and page settings in the original can be lost.** Folio warns you before the first save and offers **Save as copy** instead. It also checks whether someone changed the Doc in Google Docs since you opened it, so you don't overwrite their edits by accident.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell, quick-look window, command palette, setup dialog |
| `styles.css` | All styling, animations, light/dark themes, responsive layout |
| `app.js` | Google sign-in for several accounts, Drive API calls, rendering, previews, document editor, keyboard shortcuts |
| `classroom.js` | Google Classroom views: classes, due soon, assignments, materials, announcements |
| `create.js` | The New menu, templates, spreadsheet editor, blank Google files, uploads |
| `boot.js` | Starts the app once everything is loaded |
| `demo.js` | The sample workspace shown before you connect |
| `config.js` | Your OAuth client ID |
