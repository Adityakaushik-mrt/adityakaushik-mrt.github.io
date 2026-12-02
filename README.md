# Aditya Sharma — Data Analyst & Business Intelligence Portfolio

A lightweight, static, responsive personal portfolio website built exclusively with **HTML5**, **CSS3**, and **Vanilla JavaScript** for full compatibility with **GitHub Pages** hosting (no frameworks, no build tools, and no backend server required).

## Folder Structure

```text
aditya-data-analyst-portfolio/
├── index.html
├── style.css
├── script.js
├── js/
│   └── portfolio-logic.js
├── assets/
│   └── images/
│       ├── profile.png
│       ├── dominos-dashboard.jpg
│       ├── hr-analysis.png
│       └── bank-loan-dashboard.png
├── Aditya_Sharma.pdf
└── README.md
```

## Features

- **Clean Corporate Light Theme**: White (`#FFFFFF`) and soft slate (`#F4F7FB`) surfaces with Professional Blue (`#2563EB`) and Sky Blue (`#0EA5E9`) accents and Dark Navy (`#172554`) typography.
- **Responsive Navigation**: Smooth scrolling, active section highlighting, keyboard accessibility, and mobile hamburger drawer.
- **Balanced Hero Section**: Clean two-column layout showcasing Aditya Sharma's profile portrait (`310px` on desktop) without cluttered dashboard overlays.
- **Verified Career Sections**: About Me, chronological Work Experience timeline (4 positions), Technical Skills & Expertise, Education (B.Tech ECE, AKTU 2014), and 8 Certifications.
- **Interactive Project Portfolio**:
  - Instant Vanilla JS category filtering (`All`, `SQL`, `Power BI`, `Excel`, `Python`, `Tableau`).
  - High-resolution screenshot lightbox modal with Escape-key and backdrop-close support.
  - **+ Add New Project** modal with validation, `localStorage` persistence (`adityaPortfolioProjects`), and custom-project deletion confirmation.
  - **Export Updated Projects** downloadable JSON file (`aditya_portfolio_projects.json`).
- **Resume Download**: Direct relative link (`./Aditya_Sharma.pdf`) with HTML `download` attribute.
- **Contact Form**: Validated asynchronous submission using FormSubmit (`https://formsubmit.co/ajax/adityakaushikmrt9560@gmail.com`) with honeypot spam protection.

## Important Setup Notes Before Going Live

### 1. Resume PDF (`Aditya_Sharma.pdf`)
A clean starter `Aditya_Sharma.pdf` generated from your portfolio details is included in the root folder so the Download Resume buttons work immediately. Before publishing to GitHub Pages, replace `./Aditya_Sharma.pdf` in the repository root with your final formatted PDF resume file (keeping the exact filename `Aditya_Sharma.pdf`).

### 2. Contact Form Email Delivery (Web3Forms + FormSubmit)
The contact form is configured with your **Web3Forms** access key (`7087e9c4-0e08-444a-9642-971b965c6bbd`) submitting asynchronously to `https://api.web3forms.com/submit`, with `action="https://formsubmit.co/adityakaushikmrt9560@gmail.com"` (`method="POST"`) and FormSubmit AJAX fallback.
- Web3Forms delivers inquiries straight to the inbox associated with your access key without needing per-domain re-activation.
- If FormSubmit fallback is ever triggered on a new host, click the one-time verification link sent to `adityakaushikmrt9560@gmail.com`.

### 3. Permanently Publishing Manually Added Projects
Projects added using the **+ Add New Project** modal are saved in your browser's `localStorage` (`adityaPortfolioProjects`) so you can preview them immediately. Because GitHub Pages serves static files, `localStorage` changes only appear in your own browser and do not modify your GitHub repository automatically. To publish added projects for all visitors:
1. Click **Export Updated Projects** to download `aditya_portfolio_projects.json`.
2. Open `js/portfolio-logic.js` in your repository.
3. Add the new project entries to `DEFAULT_PROJECTS` (and upload any new local images into `assets/images/`).
4. Commit and push the updated files to GitHub.
5. GitHub Pages will publish the updated portfolio automatically.

## Publishing on GitHub Pages

1. Create a new public repository on GitHub (for example, `aditya-data-analyst-portfolio` or `Adityakaushik-mrt.github.io`).
2. Upload `index.html`, `style.css`, `script.js`, `js/portfolio-logic.js`, `assets/`, `Aditya_Sharma.pdf`, and `README.md` to the repository root.
3. Open your repository **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Select your `main` branch and `/ (root)` folder, then click **Save**.
6. Wait 1–2 minutes for GitHub Pages to publish your live URL.

## Local Testing

Because ES modules (`<script type="module">`) require HTTP(S), test locally using any static file server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
