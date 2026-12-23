// Shared by the contact form and the API route, so both show the same messages.
export const LIMITS = { name: 100, email: 254, message: 5000 };

const EMAIL = /^[^\s@,;:<>()"\\]+@[^\s@,;:<>()"\\]+\.[^\s@,;:<>()"\\]+$/;

/**
 * @param {any} input
 * @returns {{ values: { name: string, email: string, message: string }, errors: { name?: string, email?: string, message?: string } }}
 */
export function validateContact(input) {
  /** @param {string} key */
  const text = (key) => (typeof input?.[key] === "string" ? input[key].trim() : "");
  const values = { name: text("name"), email: text("email"), message: text("message") };
  /** @type {{ name?: string, email?: string, message?: string }} */
  const errors = {};

  if (!values.name) errors.name = "Please enter your name.";
  else if (values.name.length > LIMITS.name) errors.name = `Please keep your name under ${LIMITS.name} characters.`;
  // The name goes into the email subject, so no line breaks or control characters.
  else if (/[\u0000-\u001f\u007f]/.test(values.name)) errors.name = "Please remove line breaks from your name.";

  if (!values.email) errors.email = "Please enter your email.";
  else if (values.email.length > LIMITS.email || !EMAIL.test(values.email))
    errors.email = "Please enter a valid email, like name@example.com.";

  if (!values.message) errors.message = "Please write a message.";
  else if (values.message.length > LIMITS.message)
    errors.message = `Please keep your message under ${LIMITS.message} characters.`;

  return { values, errors };
}
