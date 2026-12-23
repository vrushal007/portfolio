"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      setStatus("Could not copy. Please select the address.");
    }
    setTimeout(() => setStatus(""), 3000);
  };

  return (
    <p className="copy-email">
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" className="btn btn-outline btn-small" onClick={copy} aria-label="Copy email address">
        Copy
      </button>
      <span role="status">{status}</span>
    </p>
  );
}
