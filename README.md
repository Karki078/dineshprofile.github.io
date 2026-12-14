# Dinesh Karki Portfolio: static website + Admin Panel (GitHub Pages)

Plain HTML, CSS and JavaScript. No build step, no Node.js, no PHP, no server.

## Test login (CHANGE IT FIRST)
Open `admin.html` on your site.  Username: `admin`   Password: `Admin@123`

## Trying it on your own computer
Never double-click admin.html: browsers block it. Instead double-click `start-local-windows.bat` (Windows, needs Node.js from nodejs.org or Python from python.org) or `start-local-mac.command` (Mac). Your browser opens http://localhost:8000/admin.html.

## 1. Put the site online (GitHub Pages)
1. Create a free account at github.com, then **New repository** (for example `portfolio`). Keep it **Public**.
2. Click **uploading an existing file** and drag in EVERYTHING from this folder (all pages, the `assets` and `data` folders, `.nojekyll`). Click **Commit changes**.
3. Open **Settings > Pages**. Under Branch pick `main` and `/ (root)`, then **Save**.
4. After about a minute your site is live at `https://YOUR-USERNAME.github.io/portfolio/`. The Admin Panel is at `.../admin.html`.

## 2. Connect the Admin Panel to your site (do this once)
GitHub Pages cannot save files by itself, so the panel saves your changes by committing them to your repository.
1. On github.com open **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Repository access: **Only select repositories**, pick your website repository.
3. Permissions > Repository permissions: **Contents = Read and write**. Generate and copy the token.
4. In the Admin Panel open **Publish to live site**, fill in your GitHub username, repository name and branch (`main`), paste the token and press **Connect and test**.
The token is encrypted with your admin password and stays in your own browser. Never share it.

## 3. Change the default password (first thing)
After connecting: **Account & password** > enter `Admin@123`, a new username and a new password (8+ characters) > **Change login**.

## 4. Edit and publish
Change anything, then press **Save & Publish** at the top. It is saved to your repository and GitHub Pages republishes in about 1 to 2 minutes. **Preview** shows unpublished changes in your own browser first. Choosing a colour theme publishes it immediately.

## Good to know
- The login screen is a convenience lock that runs in the browser. The real protection is your GitHub token. Use a strong password.
- Pictures are resized automatically. PDFs (resume) must be under 4 MB. For videos use a YouTube/Vimeo link, or add an MP4 to `assets/videos` on GitHub and type its path in the gallery item.
- If you edit files directly on GitHub, the Admin Panel reads the latest `data/content.json` the next time you log in.
- Keep your repository's `data` and `assets/uploads` folders when you re-upload the site; they hold your content.

## If login says it cannot load the login data
- You opened the file by double-clicking. Use the start-local file above, or your GitHub Pages address.
- Or the `data` folder was not uploaded to GitHub. In your repository check that `data/admin.json` and `data/content.json` exist. Upload by DRAGGING the folders into GitHub's upload page (the Choose-your-files button cannot upload folders).
