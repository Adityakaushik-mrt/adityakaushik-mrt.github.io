# Aditya Sharma — Personal Portfolio Website

A light, modern personal portfolio website combining a **Premium Gradient identity** with an **Analytics Dashboard layout**. Built with **HTML5, CSS3, Vanilla JavaScript, and JSON** so it runs directly on **GitHub Pages** with no runtime framework or backend server required.

## Folder Structure

```text
aditya-portfolio-new/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── content.js
│   ├── projects.js
│   └── portfolio-utils.js
├── data/
│   ├── projects.json
│   └── site-config.json
├── assets/
│   ├── images/
│   │   ├── profile.jpg
│   │   └── project-images/
│   ├── resume/
│   │   └── Aditya_Sharma.pdf
│   └── icons/
│       └── favicon.svg
├── admin/
│   ├── config.yml
│   └── README.md
└── README.md
```

## Key Features

- **Design System**: Light blue/white/lavender palette (`#F5F7FF`, `#FFFFFF`, `#172554`, `#7C3AED`, `#2563EB`, `#EDE9FE`) with `Plus Jakarta Sans`, `DM Sans`, and `JetBrains Mono` typography.
- **Split Hero Layout**: Introduction, roles, tagline, social links, and CTAs on the left; framed portrait card on the right.
- **Dynamic Single Source of Truth**:
  - `data/site-config.json` stores profile details, `profile_image`, `resume_path`, About Me, Skills, Work Experience, Education, Certifications, GitHub repositories, and contact form endpoints.
  - `data/projects.json` stores all published projects plus an **unpublished Tableau project draft** (`published: false`).
- **Interactive Project Gallery**: Filter tabs for `All Projects`, `SQL`, `Python`, `Power BI`, `Tableau`, `Excel`, and `Data Analytics`, modal lightbox preview, missing-URL button hiding, and an in-memory **Manage JSON** builder to add/edit/delete entries and download an updated `projects.json` (no fake `localStorage` persistence).
- **Accessible & Responsive**: Works smoothly across desktop, tablet, and mobile viewports with a responsive hamburger menu, skip link, keyboard Escape modal handling, and validated contact form.

---

## How to Replace Your Profile Photo (GitHub)

1. Open your repository on GitHub and navigate to `assets/images/`.
2. Upload your new portrait photo using the exact filename **`profile.jpg`** (replacing the existing file).
3. Commit the change to `main`.
4. GitHub Pages automatically deploys the updated image. No HTML, CSS, or JSON edits are needed because `data/site-config.json` points to `assets/images/profile.jpg`.

---

## How to Replace Your Resume PDF (GitHub)

1. Open your repository on GitHub and navigate to `assets/resume/`.
2. Upload your latest resume PDF using the exact filename **`Aditya_Sharma.pdf`** (replacing the existing file).
3. Commit the change to `main`.
4. Every **Download Resume** button (header, mobile menu, hero, footer) automatically serves the new PDF because all buttons read `resume_path` from `data/site-config.json`.

---

## How to Add Your Actual Tableau Project Later

1. Open `data/projects.json` and locate `"id": "tableau-draft-001"`.
2. Fill in your actual `title`, `description`, `image` (upload screenshot to `assets/images/project-images/`), `github_url`, and/or `demo_url`.
3. Change `"published": false` to `"published": true`.
4. Commit and push to GitHub. The project automatically appears under both **All Projects** and **Tableau**.

---

## Phase 2 — Step-by-Step GitHub, Email & Admin Integration Guide

### Manual Actions Required by You

1. **Create a new GitHub repository** (e.g. `aditya-portfolio-new` or your `Adityakaushik-mrt.github.io` repository).
2. **Upload website files** (`index.html`, `css/`, `js/`, `data/`, `assets/`, `admin/`, `README.md`) to the repository root and commit to `main`.
3. **Verify your profile photo** exists at `assets/images/profile.jpg`.
4. **Verify your latest resume** exists at `assets/resume/Aditya_Sharma.pdf`.
5. **Enable GitHub Pages**: Go to **Settings → Pages → Build and deployment**, set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, then save.
6. **Test the live public site**: Open the published GitHub Pages URL, test all nav links, project filters, resume download, and mobile menu.
7. **Connect Gmail contact form delivery** (choose one service — never expose your Gmail password):
   - **FormSubmit (default in `data/site-config.json`)**: After deploying to GitHub Pages, submit one test message through the contact form. Open the activation email sent to `adityakaushikmrt9560@gmail.com` and click **Activate Form**.
   - **Web3Forms (alternative)**: Sign up at `https://web3forms.com` with your Gmail address, copy your public access key, and paste it into `contact.form.web3forms_access_key` inside `data/site-config.json`.
   - **Formspree (alternative)**: Create a form at `https://formspree.io`, copy your form endpoint (`https://formspree.io/f/xxxxxx`), and paste it into `contact.form.fallback_formspree_endpoint` inside `data/site-config.json`.
8. **Connect the Future Admin Dashboard (Decap CMS)**: Follow the steps in `admin/README.md` to configure a GitHub OAuth proxy (Netlify Identity, Cloudflare Worker, or Vercel proxy), update `admin/config.yml`, and add `admin/index.html`.
9. **Add/Publish projects through the browser**: Once Decap CMS OAuth is active, sign in at `/admin/`, edit `data/projects.json`, upload screenshots, and click Publish to commit directly to GitHub.
10. **Final verification**: Test the contact form delivery to your Gmail inbox, confirm every GitHub link and resume PDF opens correctly, and verify on mobile and desktop browsers.

## Running Locally

Because browsers restrict `fetch()` on `file://` URLs, serve the folder over HTTP:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
