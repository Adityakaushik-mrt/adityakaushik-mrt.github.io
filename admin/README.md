# Future Secure Admin Dashboard (Git-Based CMS)

This folder prepares the portfolio for a **real, secure GitHub-connected Admin Dashboard** using **Decap CMS** (formerly Netlify CMS) or another authenticated Git-based CMS.

## Why There Is No Client-Only Admin Login Here

GitHub Pages only serves static files. Plain browser JavaScript cannot safely hold a GitHub Personal Access Token or commit directly to a repository without exposing credentials to every visitor. Saving changes only in `localStorage` is also not permanent storage.

## How to Enable This Admin Dashboard (Manual Setup Required)

1. **Choose an OAuth Authentication Proxy**
   GitHub OAuth requires a confidential client secret, so an OAuth proxy is needed between Decap CMS and GitHub:
   - **Option A (Recommended):** Deploy the site or a tiny OAuth proxy on **Netlify** using built-in Netlify Identity + Git Gateway, OR
   - **Option B:** Host an open-source Cloudflare Worker / Vercel serverless GitHub OAuth proxy (for example, `decap-cms-github-oauth-provider`).
2. **Update `admin/config.yml`**
   - Replace `YOUR_GITHUB_USERNAME/YOUR_REPO_NAME` with your actual repository.
   - Replace `base_url` with your deployed OAuth proxy URL.
3. **Add `admin/index.html`**
   Once OAuth is configured, create `admin/index.html` loading Decap CMS from the official CDN (`https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.js`).
4. **Sign In & Manage Everything Visually**
   After authentication is active, visiting `https://your-site/admin/` will let you:
   - Add, edit, and delete projects in `data/projects.json`
   - Upload project screenshots into `assets/images/project-images/`
   - Replace `assets/images/profile.jpg`
   - Replace `assets/resume/Aditya_Sharma.pdf`
   - Edit About Me, Skills, Experience, Education, and Certifications in `data/site-config.json`
   - Commit and publish changes straight to your `main` branch on GitHub

> **Security Reminder:** Never commit GitHub tokens, OAuth client secrets, or Gmail passwords into this repository or frontend JavaScript files.
