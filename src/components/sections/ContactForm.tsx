"use client";

import { useState, type FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { LIMITS, validateContact } from "@/app/api/contact/validate.mjs";
import { profile } from "@/data/profile";

type Errors = ReturnType<typeof validateContact>["errors"];
type Result = { ok: boolean; text: string };

const FAILED = `The message could not be sent. Please email me at ${profile.email}.`;

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<Result | null>(null);

  const showErrors = (form: HTMLFormElement, found: Errors) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return Boolean(first);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setResult(null);
    if (showErrors(form, validateContact(data).errors)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json();
      if (res.ok) {
        form.reset();
        setResult({ ok: true, text: body.message });
      } else if (!showErrors(form, body.errors ?? {})) {
        setResult({ ok: false, text: FAILED });
      }
    } catch {
      setResult({ ok: false, text: FAILED });
    } finally {
      setLoading(false);
    }
  };

  const field = (name: keyof typeof LIMITS) => ({
    id: `contact-${name}`,
    name,
    required: true,
    error: Boolean(errors[name]),
    helperText: errors[name],
    slotProps: { htmlInput: { maxLength: LIMITS[name] } },
  });

  // noValidate: our own messages are shown next to each field instead of browser popups.
  return (
    <form className="contact-form" method="post" noValidate onSubmit={handleSubmit}>
      <TextField {...field("name")} label="Name" autoComplete="name" />
      <TextField {...field("email")} label="Email" type="email" autoComplete="email" />
      <TextField {...field("message")} label="Message" multiline rows={5} />
      <div className="honeypot" aria-hidden>
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" variant="contained" loading={loading} className="submit-button">
        Send message
      </Button>
      <div role="status">
        {result && <Alert severity={result.ok ? "success" : "error"}>{result.text}</Alert>}
      </div>
    </form>
  );
}
