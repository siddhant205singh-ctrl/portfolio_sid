import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Code2,
  Copy,
  Feather,
  Github,
  Linkedin,
  Mail,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { PROFILE } from "../assets/fallbackData";
import MagneticButton from "../components/MagneticButton";
import SectionHeading from "../components/SectionHeading";
import Floatable from "../features/antigravity/Floatable";
import api from "../utils/api";

const INITIAL_FORM = { name: "", email: "", message: "" };

/**
 * Contact section featuring an Owl-Post flying animation on submit,
 * a stamped Crimson Wax Seal success card, and a friendly error fallback.
 */
export default function ContactSection({ reducedMotion }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus("loading");
    setFeedback("");

    try {
      const [response] = await Promise.all([
        api.post("/contact", {
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        }),
        new Promise((resolve) => setTimeout(resolve, reducedMotion ? 150 : 900)),
      ]);

      const dispatched = response.data?.data?.emailDispatched !== false;
      setStatus("success");
      setFeedback(
        dispatched
          ? response.data?.message ||
              "Your owl has arrived safely! Message sealed and delivered."
          : response.data?.message ||
              "Your message was saved, though email notification is currently disabled or blocked."
      );
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus("error");
      const msg =
        err.response?.data?.message ||
        (err.code === "ECONNABORTED"
          ? "The Owlery server is waking up (timeout). Please retry in a few seconds."
          : "Stormy skies delayed the Owlery server. Please retry or send a direct email.");
      setFeedback(msg);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const socials = [
    { name: "GitHub", href: PROFILE.links.github, icon: Github },
    { name: "LinkedIn", href: PROFILE.links.linkedin, icon: Linkedin },
    { name: "LeetCode", href: PROFILE.links.leetcode, icon: Code2 },
    { name: "Email", href: `mailto:${PROFILE.email}`, icon: Mail },
  ];

  return (
    <section id="contact" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="07 // Owl Post"
          title="Dispatch an Owl"
          subtitle="Have an internship quest, collaboration idea, or full-stack project? Send a sealed parchment."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="glass-panel flex flex-col justify-between rounded-3xl p-7 lg:col-span-5"
          >
            <div>
              <h3 className="font-display text-2xl font-bold text-[#1f140a] dark:text-[#f8f1df]">
                Owlery Coordinates
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4a341e] dark:text-[#d4c8ae]">
                Always eager to connect with fellow builders, founders, and recruiters crafting
                ambitious full-stack and AI products.
              </p>

              <div className="mt-6 rounded-2xl border border-amber-800/25 bg-amber-900/5 p-4 dark:border-amber-400/20 dark:bg-[#090812]/70">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#4a341e] dark:text-[#d4c8ae]">
                  Primary Owl Address
                </span>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="truncate font-mono text-sm font-medium text-[#7c3f06] hover:underline dark:text-amber-300"
                  >
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    data-floatable="true"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-800/35 px-2.5 py-1 font-mono text-xs text-[#1f140a] transition hover:border-amber-600 dark:border-amber-400/30 dark:text-amber-200"
                  >
                    <Copy className="h-3 w-3" />
                    <span>{copied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-[#4a341e] dark:text-[#d4c8ae]">
                Enchanted Portals
              </p>
              <div className="grid grid-cols-2 gap-3">
                {socials.map(({ name, href, icon: Icon }) => (
                  <motion.a
                    key={name}
                    data-floatable="true"
                    href={href}
                    target={name === "Email" ? undefined : "_blank"}
                    rel={name === "Email" ? undefined : "noreferrer"}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-3 rounded-2xl border border-amber-800/25 bg-amber-50/75 px-4 py-3 text-sm font-medium text-[#1f140a] transition hover:border-amber-600 dark:border-amber-400/20 dark:bg-[#141124]/80 dark:text-[#f8f1df] dark:hover:border-amber-400/60"
                  >
                    <Icon className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                    <span>{name}</span>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Owl Post Form / Flying Owl / Crimson Wax Seal Card */}
          <div className="glass-panel relative overflow-hidden rounded-3xl p-7 lg:col-span-7">
            <AnimatePresence mode="wait">
              {status === "loading" && (
                <motion.div
                  key="owl-flight"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[340px] flex-col items-center justify-center text-center"
                >
                  <motion.div
                    animate={
                      reducedMotion
                        ? {}
                        : { x: [-90, 90], y: [18, -28, 10], rotate: [-8, 6, -4] }
                    }
                    transition={{ duration: 1.2, repeat: Infinity, repeatType: "reverse" }}
                    className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/15 shadow-[0_0_30px_rgba(234,179,8,0.35)]"
                  >
                    {/* Stylized Owl + Letter SVG */}
                    <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
                      <path
                        d="M12 24 C20 14, 44 14, 52 24 L32 36 Z"
                        fill="#fef3c7"
                        stroke="#d4af37"
                        strokeWidth="2"
                      />
                      <circle cx="27" cy="24" r="2.2" fill="#1f140a" />
                      <circle cx="37" cy="24" r="2.2" fill="#1f140a" />
                      <polygon points="32,26 29,30 35,30" fill="#d97706" />
                      <rect x="22" y="38" width="20" height="14" rx="2" fill="#efe1be" stroke="#991b1b" strokeWidth="1.8" />
                      <circle cx="32" cy="45" r="3" fill="#991b1b" />
                    </svg>
                  </motion.div>
                  <h3 className="font-display text-xl font-bold text-[#1f140a] dark:text-amber-200">
                    Hedwig is taking flight...
                  </h3>
                  <p className="mt-2 font-mono text-xs text-[#4a341e] dark:text-[#d4c8ae]">
                    Carrying your scroll across the Express API to Siddhant&apos;s Owlery
                  </p>
                </motion.div>
              )}

              {status === "success" && (
                <motion.div
                  key="wax-seal"
                  role="status"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[340px] flex-col items-center justify-center text-center"
                >
                  {/* Stamped Crimson Hogwarts Wax Seal */}
                  <motion.div
                    initial={reducedMotion ? {} : { scale: 1.8, rotate: -18, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 220, damping: 14 }}
                    className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-red-900 bg-gradient-to-br from-red-600 via-red-700 to-red-950 text-amber-200 shadow-[0_8px_32px_rgba(185,28,28,0.55)]"
                  >
                    <span className="font-display text-3xl font-extrabold">H</span>
                    <span className="absolute -inset-2 rounded-full border border-dashed border-amber-400/40" />
                  </motion.div>

                  <span className="rounded-full border border-emerald-600/35 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Sealed &amp; Delivered
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#1f140a] dark:text-[#f8f1df]">
                    Owl Post Received!
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#4a341e] dark:text-[#d4c8ae]">
                    {feedback}
                  </p>

                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-700/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-[#1f140a] transition hover:border-amber-600 dark:border-amber-400/30 dark:text-amber-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Send Another Owl</span>
                  </button>
                </motion.div>
              )}

              {(status === "idle" || status === "error") && (
                <motion.form
                  key="owl-form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Floatable>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-sm font-medium text-[#1f140a] dark:text-[#f8f1df]"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Hermione Granger"
                        required
                        className="w-full rounded-xl border border-amber-800/30 bg-amber-50/85 px-4 py-3 text-sm text-[#1f140a] transition focus:border-amber-600 focus:outline-none dark:border-amber-400/25 dark:bg-[#090812]/80 dark:text-[#f8f1df] dark:focus:border-amber-400"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-rose-400">
                          {errors.name}
                        </p>
                      )}
                    </Floatable>

                    <Floatable>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-sm font-medium text-[#1f140a] dark:text-[#f8f1df]"
                      >
                        Owl Address (Email)
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="wizard@hogwarts.edu"
                        required
                        className="w-full rounded-xl border border-amber-800/30 bg-amber-50/85 px-4 py-3 text-sm text-[#1f140a] transition focus:border-amber-600 focus:outline-none dark:border-amber-400/25 dark:bg-[#090812]/80 dark:text-[#f8f1df] dark:focus:border-amber-400"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-rose-400">
                          {errors.email}
                        </p>
                      )}
                    </Floatable>
                  </div>

                  <Floatable className="mt-5">
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-sm font-medium text-[#1f140a] dark:text-[#f8f1df]"
                    >
                      Parchment Scroll (Message)
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Write your message across the Marauder's ink..."
                      required
                      className="w-full resize-none rounded-xl border border-amber-800/30 bg-amber-50/85 px-4 py-3 text-sm text-[#1f140a] transition focus:border-amber-600 focus:outline-none dark:border-amber-400/25 dark:bg-[#090812]/80 dark:text-[#f8f1df] dark:focus:border-amber-400"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs font-medium text-red-700 dark:text-rose-400">
                        {errors.message}
                      </p>
                    )}
                  </Floatable>

                  {status === "error" && (
                    <div
                      role="alert"
                      className="mt-5 flex items-center gap-2.5 rounded-xl border border-red-600/40 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{feedback}</span>
                    </div>
                  )}

                  <Floatable className="mt-6 inline-block">
                    <MagneticButton
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-red-800 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-600/25 transition hover:brightness-110 sm:w-auto"
                    >
                      <Feather className="h-4 w-4" />
                      <span>Send Owl</span>
                    </MagneticButton>
                  </Floatable>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
