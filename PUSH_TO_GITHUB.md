# How to Push Code to GitHub (Step-by-Step Guide)

Follow either **Method 1 (Terminal)** or **Method 2 (GitHub Desktop GUI)** below.

---

## 🛠️ Method 1: Using Terminal / Command Prompt

### Step 1: Open Terminal in Project Folder
Run this command in VS Code Terminal or PowerShell:

```powershell
cd "C:\Users\RUTHVIK VAVILALA\.gemini\antigravity\scratch\smart-attendance-system"
```

### Step 2: Initialize Git & Stage All Files
Run these 3 commands:

```bash
git init
git add .
git commit -m "Initial commit: Smart Attendance System using Face Recognition"
```

### Step 3: Create Repository on GitHub Website
1. Open [github.com/new](https://github.com/new) in your browser.
2. Set Repository Name to: `smart-attendance-system`
3. Click **Create repository**.

### Step 4: Link Remote & Push
Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username and run:

```bash
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/smart-attendance-system.git
git branch -M main
git push -u origin main
```

---

## 🖥️ Method 2: Using GitHub Desktop (Easiest Visual App)

1. Download **GitHub Desktop** from [desktop.github.com](https://desktop.github.com/).
2. Open GitHub Desktop and log in with your GitHub account.
3. Click **File -> Add Local Repository...**
4. Browse to: `C:\Users\RUTHVIK VAVILALA\.gemini\antigravity\scratch\smart-attendance-system`
5. Click **Publish repository** to push it directly to your GitHub account!

---

## 🌐 How to Publish as a Live Website (GitHub Pages)

Once your code is pushed to GitHub, run this single command to publish the website live:

```bash
npm run deploy
```

Your website will be published live at:
`https://YOUR_GITHUB_USERNAME.github.io/smart-attendance-system/`
