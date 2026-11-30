# Library Management System

A static web app to add, search, issue and return books. Built with HTML, CSS and vanilla JavaScript. Data is saved in the browser's LocalStorage, so it survives refreshes. No backend or database is needed.

## Features
Dashboard stats, add books (validated, no duplicate IDs), search and category filter, issue and return with automatic quantity updates, transaction history, and delete with confirmation (blocked while copies are issued).

## Run in VS Code
1. Create a folder `library-management-system` and add `index.html`, `style.css`, `script.js`, `netlify.toml`, `README.md`.
2. Open the folder in VS Code (File > Open Folder).
3. Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**. (Double-clicking `index.html` also works.)

## Upload to GitHub
```
git init
git add .
git commit -m "Library Management System"
git branch -M main
git remote add origin https://github.com/<your-username>/library-management-system.git
git push -u origin main
```
Create the empty repository on github.com first, then run the commands above.

## Deploy on Netlify
1. Log in at netlify.com and choose **Add new site > Import an existing project**.
2. Connect GitHub and pick the repository.
3. Leave the build command empty and set publish directory to `.` (already set in `netlify.toml`), then click **Deploy**.
4. Or use drag and drop: open **Sites** and drop the project folder onto the page.

## How it works (for viewing/explaining)
- `script.js` keeps two arrays, `books` and `tx` (transactions), saved to LocalStorage after every change.
- Issuing lowers a book's `available` count; returning raises it. Issued = `qty - available`.
- To reset the demo data, clear the site's LocalStorage in browser DevTools.

## Version 2 additions
Overdue tracking (loan period 7 to 30 days, Rs.2 per day fine), edit books, issue straight from the book list, usage and category charts, filters on history, CSV export, JSON backup, reset demo data, and global search.
