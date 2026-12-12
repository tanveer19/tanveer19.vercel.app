/* eslint-env node */
/**
 * Vercel Serverless Function: POST /api/contact
 *
 * Verifies Google reCAPTCHA v3 token, then sends the email via EmailJS REST API.
 *
 * Required environment variables (set in Vercel dashboard):
 *   RECAPTCHA_SECRET_KEY   - Google reCAPTCHA v3 secret key
 *   EMAILJS_SERVICE_ID     - EmailJS service ID
 *   EMAILJS_TEMPLATE_ID    - EmailJS template ID
 *   EMAILJS_PUBLIC_KEY     - EmailJS public key
 *   EMAILJS_PRIVATE_KEY    - EmailJS private key (Account > Security)
 * Optional:
 *   RECAPTCHA_ALLOWED_HOSTS - comma-separated hostnames accepted from reCAPTCHA
 */

const LIMITS = { name: 100, email: 254, subject: 200, comment: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECAPTCHA_ACTION = "contact_form";
const MIN_SCORE = 0.5;
const ALLOWED_HOSTS = (
  process.env.RECAPTCHA_ALLOWED_HOSTS || "tanveer19.vercel.app,localhost"
)
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};

    // 1. Validate input
    const fields = {};
    for (const [key, max] of Object.entries(LIMITS)) {
      const value = typeof body[key] === "string" ? body[key].trim() : "";
      if (!value || value.length > max) {
        return res.status(400).json({ error: `Invalid ${key}.` });
      }
      fields[key] = value;
    }

    if (
      !EMAIL_RE.test(fields.email) ||
      /[\r\n]/.test(fields.name + fields.email + fields.subject)
    ) {
      return res.status(400).json({ error: "Invalid input." });
    }

    const { recaptchaToken } = body;
    if (typeof recaptchaToken !== "string" || !recaptchaToken) {
      return res.status(400).json({ error: "Missing reCAPTCHA token." });
    }

    // 2. Verify reCAPTCHA token
    const verifyRes = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: process.env.RECAPTCHA_SECRET_KEY || "",
          response: recaptchaToken,
        }),
      },
    );
    const verifyData = await verifyRes.json();

    if (
      !verifyData.success ||
      verifyData.score < MIN_SCORE ||
      verifyData.action !== RECAPTCHA_ACTION ||
      !ALLOWED_HOSTS.includes(verifyData.hostname)
    ) {
      return res
        .status(400)
        .json({ error: "reCAPTCHA verification failed. Please try again." });
    }

    // 3. Send email via EmailJS REST API
    const emailjsRes = await fetch(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: process.env.EMAILJS_SERVICE_ID,
          template_id: process.env.EMAILJS_TEMPLATE_ID,
          user_id: process.env.EMAILJS_PUBLIC_KEY,
          accessToken: process.env.EMAILJS_PRIVATE_KEY,
          template_params: fields,
        }),
      },
    );

    if (!emailjsRes.ok) {
      const text = await emailjsRes.text();
      console.error("EmailJS error:", text);
      return res.status(502).json({ error: "Failed to send email." });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Contact handler error:", err);
    return res.status(500).json({ error: "Server error. Please try again." });
  }
}
