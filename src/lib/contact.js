/**
 * CONTACT FORM VALIDATION
 * -----------------------
 * Shared by the browser (instant feedback in Contact.jsx) and the server
 * (the API route in app/api/contact/route.js). The server never trusts the
 * client, so it runs the same checks again.
 */

export const LIMITS = { name: 80, email: 120, message: 2000, minMessage: 10 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * @param {{name?: string, email?: string, message?: string}} input
 * @returns {{ data: {name:string,email:string,message:string}, errors: Record<string,string> }}
 */
export function validateContact(input) {
  const data = {
    name: String(input?.name ?? "").trim(),
    email: String(input?.email ?? "").trim(),
    message: String(input?.message ?? "").trim(),
  };
  const errors = {};

  if (!data.name) errors.name = "Please tell me your name.";
  else if (data.name.length > LIMITS.name) errors.name = `Keep it under ${LIMITS.name} characters.`;

  if (!EMAIL_RE.test(data.email)) errors.email = "That email doesn't look right.";
  else if (data.email.length > LIMITS.email) errors.email = "That email is too long.";

  if (data.message.length < LIMITS.minMessage) errors.message = "A little more detail, please (10+ characters).";
  else if (data.message.length > LIMITS.message) errors.message = `Keep it under ${LIMITS.message} characters.`;

  return { data, errors };
}
