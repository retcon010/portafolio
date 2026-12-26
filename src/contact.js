const CONTACT_EMAIL = "minumassengo@gmail.com";

export function createContactMailto({ name, email, subject, message }, language) {
  const defaultSubject = language === "en"
    ? `Portfolio contact from ${name}`
    : `Contacto desde el portfolio - ${name}`;
  const senderDetails = language === "en"
    ? `Name: ${name}\nEmail: ${email}`
    : `Nombre: ${name}\nEmail: ${email}`;
  const body = `${senderDetails}\n\n${message}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject || defaultSubject)}&body=${encodeURIComponent(body)}`;
}
