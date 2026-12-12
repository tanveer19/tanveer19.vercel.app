# Tanveer's Portfolio

Live site: https://tanveer19.vercel.app

Built with **Astro 7** (static output, React islands for the portfolio gallery and contact form), **Tailwind CSS 4 / SCSS**, **Bun**, and a **Vercel Serverless Function** (`/api/contact`) backed by **Google reCAPTCHA v3** and **EmailJS**.

---

## Project structure

- `src/pages/` — Astro pages (`index.astro`, `404.astro`)
- `src/layouts/Layout.astro` — HTML shell, SEO meta tags, AOS init
- `src/components/` — sections as `.astro` components (no client JS); only
  `portfolio/PortfolioAnimation.jsx` and `Contact/ContactForm.jsx` hydrate as React islands
- `src/assets/scss/` — legacy theme styles (in the `components` cascade layer)
- `api/contact.js` — Vercel serverless function for the contact form

---

## Local Development

### 1. Install dependencies
```bash
bun install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

| Variable | Exposure | Description |
| --- | --- | --- |
| `PUBLIC_RECAPTCHA_SITE_KEY` | Browser (public) | Google reCAPTCHA v3 **Site Key** |
| `RECAPTCHA_SECRET_KEY` | Server only | Google reCAPTCHA v3 **Secret Key** |
| `EMAILJS_SERVICE_ID` | Server only | EmailJS Service ID |
| `EMAILJS_TEMPLATE_ID` | Server only | EmailJS Template ID |
| `EMAILJS_PUBLIC_KEY` | Server only | EmailJS Public Key |
| `EMAILJS_PRIVATE_KEY` | Server only | EmailJS Private Key (Account → Security) |
| `RECAPTCHA_ALLOWED_HOSTS` | Server only *(optional)* | Comma-separated allowed hostnames (default: `tanveer19.vercel.app,localhost`) |

### 3. Run the dev server
- **Frontend only** (`astro dev` does not mount `/api/contact`):
  ```bash
  bun dev
  ```
- **Frontend + `/api/contact` serverless function**:
  ```bash
  bunx vercel dev
  ```

---

## Deploying to Vercel

This project is configured for zero-config deployment on **Vercel** (static Astro build + `/api/contact` serverless function + security headers in `vercel.json`).

### 1. External Service Setup (One-Time)

1. **EmailJS** ([dashboard.emailjs.com](https://dashboard.emailjs.com)):
   - Create an Email Service and Email Template expecting `{{name}}`, `{{email}}`, `{{subject}}`, and `{{comment}}`.
   - Go to **Account → Security** and enable:
     - **Use Private Key (recommended)**
     - **Allow EmailJS API for non-browser applications**
   - Copy your **Service ID**, **Template ID**, **Public Key**, and **Private Key**.

2. **Google reCAPTCHA v3** ([google.com/recaptcha/admin](https://www.google.com/recaptcha/admin)):
   - Register a new **reCAPTCHA v3** site.
   - Add your domains (e.g. `tanveer19.vercel.app` and `localhost`).
   - Copy the **Site Key** and **Secret Key**.

### 2. Configure Vercel Project

1. Import the GitHub repository (`tanveer19/tanveer19.vercel.app`) at [vercel.com/new](https://vercel.com/new), or use the existing linked project.
2. Confirm Build & Output settings (auto-detected by Vercel):
   - **Framework Preset:** `Astro`
   - **Install Command:** `bun install`
   - **Build Command:** `bun run build`
   - **Output Directory:** `dist`
3. Go to **Project Settings → Environment Variables** and add for **Production** (and **Preview** if desired):
   - `PUBLIC_RECAPTCHA_SITE_KEY`
   - `RECAPTCHA_SECRET_KEY`
   - `EMAILJS_SERVICE_ID`
   - `EMAILJS_TEMPLATE_ID`
   - `EMAILJS_PUBLIC_KEY`
   - `EMAILJS_PRIVATE_KEY`
   - *(Optional)* `RECAPTCHA_ALLOWED_HOSTS` (add your custom domain or preview hostname if needed)

### 3. Deploy

#### Option A: Automatic Git Deployment (Recommended)
Push to the `main` branch on GitHub — Vercel automatically builds and deploys to production:
```bash
git add .
git commit -m "Deploy update"
git push origin main
```
Pushing to any other branch or opening a pull request creates a **Preview Deployment**.

#### Option B: Deploy via Vercel CLI
```bash
# Link to the existing Vercel project (first time only)
bunx vercel link

# Deploy a preview build
bunx vercel

# Deploy directly to production
bunx vercel --prod
```
