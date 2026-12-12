import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import Contact from "./Contact";

// Island entry point: the reCAPTCHA provider used to wrap the whole SPA,
// now it only wraps the form.
export default function ContactForm() {
  return (
    <GoogleReCaptchaProvider reCaptchaKey={import.meta.env.PUBLIC_RECAPTCHA_SITE_KEY}>
      <Contact />
    </GoogleReCaptchaProvider>
  );
}
