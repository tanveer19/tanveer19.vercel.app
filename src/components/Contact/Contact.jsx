import React, { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

const Contact = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  const onSubmit = useCallback(
    async (data, e) => {
      e.preventDefault();
      setMessage("");
      setErrorMsg("");

      if (!executeRecaptcha) {
        setErrorMsg("reCAPTCHA not ready. Please wait and try again.");
        return;
      }

      setSubmitting(true);

      try {
        const recaptchaToken = await executeRecaptcha("contact_form");

        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, recaptchaToken }),
        });

        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
          setErrorMsg(json.error || "Something went wrong. Please try again.");
        } else {
          reset();
          setMessage("Your message has been sent successfully!");
        }
      } catch (err) {
        console.error(err);
        setErrorMsg("Network error. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [executeRecaptcha, reset],
  );

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="row flex flex-wrap">
          <div className="col-md-6 w-1/2">
            <div className="form-group mb-3 mr-3">
              <input
                type="text"
                className="form-control w-full py-2 px-3 block theme-light "
                placeholder="Full name"
                maxLength={100}
                {...register("name", { required: true, maxLength: 100 })}
              />
              {errors.name && errors.name.type === "required" && (
                <span className="invalid-feedback">Name is required</span>
              )}
            </div>
          </div>
          {/* End .col-6 */}

          <div className="col-md-6 w-1/2">
            <div className="form-group mb-3">
              <input
                type="email"
                className="form-control w-full py-2 px-3 block theme-light"
                placeholder="Email address"
                maxLength={254}
                {...register(
                  "email",
                  {
                    required: "Email is Required",
                    maxLength: {
                      value: 254,
                      message: "Email is too long",
                    },
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: "Entered value does not match email format",
                    },
                  },
                  { required: true },
                )}
              />
              {errors.email && (
                <span className="invalid-feedback">{errors.email.message}</span>
              )}
            </div>
          </div>
          {/* End .col-6 */}

          <div className="col-12 w-full">
            <div className="form-group mb-3">
              <input
                type="text"
                className="form-control w-full py-2 px-3 block theme-light"
                placeholder="Subject"
                maxLength={200}
                {...register("subject", { required: true, maxLength: 200 })}
              />
              {errors.subject && (
                <span className="invalid-feedback">Subject is required.</span>
              )}
            </div>
          </div>
          {/* End .col-12 */}

          <div className="col-12 w-full">
            <div className="form-group mb-3">
              <textarea
                rows="4"
                className="form-control w-full py-2 px-3 block theme-light"
                placeholder="Type comment"
                maxLength={5000}
                {...register("comment", { required: true, maxLength: 5000 })}
              ></textarea>
              {errors.comment && (
                <span className="invalid-feedback">Comment is required.</span>
              )}
            </div>
          </div>
          {/* End .col-12 */}

          <div className="col-12">
            <div className="btn-bar">
              <button className="px-btn px-btn-white" disabled={submitting}>
                {submitting ? "Sending…" : "Send Message"}
              </button>
            </div>
          </div>
          {/* End .col-12 */}
        </div>
      </form>
      {message && <p className="text-green-500 mt-3">{message}</p>}
      {errorMsg && <p className="text-red-500 mt-3">{errorMsg}</p>}
    </>
  );
};

export default Contact;
