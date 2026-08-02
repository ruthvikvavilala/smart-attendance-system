# GitHub & GitHub Pages Deployment Guide

This project is pre-configured with `gh-pages` and relative asset resolution for automated deployment to GitHub Pages.

---

## 🛠️ Step-by-Step GitHub Deployment

### 1. Initialize Git & Create Initial Commit
Open terminal in `C:\Users\RUTHVIK VAVILALA\.gemini\antigravity\scratch\smart-attendance-system` and run:

```bash
git init
git add .
git commit -m "Initial commit: Smart Attendance System using Face Recognition"
```

### 2. Create GitHub Repository
1. Go to [https://github.com/new](https://github.com/new).
2. Set repository name to: `smart-attendance-system`.
3. Keep it **Public** (required for free GitHub Pages).
4. Click **Create repository** (do NOT initialize with README/gitignore as they are already included).

### 3. Push to GitHub Remote
Replace `YOUR_USERNAME` with your actual GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/smart-attendance-system.git
git branch -M main
git push -u origin main
```

### 4. Deploy to GitHub Pages
Run the automated deployment script:

```bash
npm run deploy
```

> **Note**: `npm run deploy` automatically executes `predeploy` (`npm run build`) and publishes the static bundle from `dist/` directly to the `gh-pages` branch on GitHub!

---

## 🌐 Enabling GitHub Pages in Repository Settings
1. On GitHub, navigate to your repository **Settings** tab.
2. Under Code and automation, click **Pages**.
3. Under **Build and deployment -> Source**, select **Deploy from a branch**.
4. Set Branch to **`gh-pages`** and folder to **`/ (root)`**, then click **Save**.

Your live website will be accessible at:
`https://YOUR_USERNAME.github.io/smart-attendance-system/`
