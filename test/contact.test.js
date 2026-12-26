import assert from "node:assert/strict";
import test from "node:test";
import { createContactMailto } from "../src/contact.js";

test("creates a Spanish email with the portfolio recipient and sender details", () => {
  const mailto = new URL(createContactMailto({
    name: "Minu",
    email: "minu@example.com",
    subject: "",
    message: "Hola, mundo"
  }, "es"));

  assert.equal(mailto.protocol, "mailto:");
  assert.equal(mailto.pathname, "minumassengo@gmail.com");
  assert.equal(mailto.searchParams.get("subject"), "Contacto desde el portfolio - Minu");
  assert.equal(mailto.searchParams.get("body"), "Nombre: Minu\nEmail: minu@example.com\n\nHola, mundo");
});

test("preserves an English custom subject and localizes the sender details", () => {
  const mailto = new URL(createContactMailto({
    name: "Minu",
    email: "minu@example.com",
    subject: "Hello",
    message: "Hi"
  }, "en"));

  assert.equal(mailto.searchParams.get("subject"), "Hello");
  assert.equal(mailto.searchParams.get("body"), "Name: Minu\nEmail: minu@example.com\n\nHi");
});
