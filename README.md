# Monetise Launch Kit

The beta preview of the Monetise Launch Kit, as a plain static website. There's nothing to install and no build step, so Vercel serves the files as they are.

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` | The app (Dashboard, Launches, Resources) |
| `viewer.html` | Opens a resource on its own page ("Open in New Tab") |
| `css/` | Styles |
| `js/` | The app's code |
| `img/` | Logos |
| `boards/` | Snapshots and thumbnails of the Miro swipe-file boards |
| `files/` | The downloadable PDFs and Word contracts |
| `pages/` | Page images used to preview each PDF and contract |
| `vercel.json` | Small Vercel settings: clean URLs and image caching |

## Put it online with GitHub and Vercel

You need a free GitHub account and a free Vercel account. It takes about 10 minutes.

### 1. Put the files on GitHub
1. Unzip `monetise-launch-kit.zip` on your computer.
2. Go to github.com and sign in (or sign up).
3. Click **+** (top right), then **New repository**.
4. Name it `monetise-launch-kit`. Set it to **Private** if you don't want anyone seeing the code. Click **Create repository**.
5. On the next page, click the **uploading an existing file** link.
6. Open the unzipped `monetise-launch-kit` folder, select **everything inside it** (not the folder itself) and drag it into the browser window. `index.html` has to sit at the top level of the repo, not inside a subfolder.
7. Wait for the upload to finish, then click **Commit changes**.

### 2. Connect it to Vercel
1. Go to vercel.com and click **Sign Up**, then **Continue with GitHub**.
2. Click **Add New…**, then **Project**.
3. Find `monetise-launch-kit` in the list and click **Import**. If it isn't listed, click **Adjust GitHub App Permissions** and give Vercel access to that repo.
4. Leave the settings as they are: Framework Preset **Other**, no build command, root directory `./`.
5. Click **Deploy**.

After about 30 seconds you get a link like `monetise-launch-kit.vercel.app`. That's the live site.

### 3. Making changes later
Edit or re-upload a file in GitHub and commit. Vercel redeploys on its own within a minute, and the same link shows the new version.

### Optional: your own domain
In Vercel, open the project, go to **Settings → Domains**, add your domain (for example `kit.yourdomain.com`), and follow the DNS record Vercel shows you.

## How it behaves outside Claude

- **Miro boards:** the boards are set to "anyone with the link can view", so the swipe files load as live, scrollable boards. If a board ever fails to load, the app falls back to the saved snapshot by itself.
- **Downloads** work as normal browser downloads.
- **Data is saved per browser.** Launches, tasks, copy and debrief answers you add live in that browser's local storage, so they don't sync between devices or people. Shared logins, saving for the whole team and live Whop syncing are part of the full build.
- **"Get Claude's Read"** on the debrief only works inside Claude, so it hides itself on the Vercel version.
- **Reset Sample Data** (bottom left) clears anything you've added and restores the sample launches.

## For the developers

This is a front-end prototype. All data is sample data plus whatever the user types, held in `localStorage` under the key `monetise-beta-v1`. Use it as the reference for screens and flows. The real build needs logins, a database, and the Whop connection described in the developer brief.
