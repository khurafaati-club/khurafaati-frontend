/**
 * Opens the visitor's email app with a message filled in from a form. Forms use this until
 * there's a backend (or a form service such as Formspree) to send them directly.
 */
export function openMail(to: string, subject: string, form: HTMLFormElement) {
  const lines: string[] = [];
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string" && value.trim()) lines.push(`${key}: ${value.trim()}`);
  });
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
