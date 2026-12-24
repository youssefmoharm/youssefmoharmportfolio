import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import handler from "../api/contact.js";

const good = { name: "Dana", email: "dana@example.com", company: "Acme", message: "Hello", topic: "intern" };
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.RESEND_API_KEY;
});

async function call(body, { method = "POST", ip = "1.1.1.1" } = {}) {
  const out = {};
  const res = {
    setHeader() {},
    status(code) {
      out.status = code;
      return this;
    },
    json(data) {
      out.data = data;
      return this;
    },
  };
  await handler({ method, body, headers: { "x-forwarded-for": ip } }, res);
  return out;
}

test("rejects wrong methods and incomplete messages", async () => {
  assert.equal((await call(good, { method: "GET" })).status, 405);
  assert.equal((await call({ ...good, email: "nope" })).status, 400);
  assert.equal((await call({ ...good, message: " " })).status, 400);
  assert.equal((await call(undefined)).status, 400);
});

test("says so when no key is set", async () => {
  assert.deepEqual(await call(good), { status: 503, data: { error: "not_configured" } });
});

test("sends the message with the visitor as reply-to", async () => {
  process.env.RESEND_API_KEY = "test";
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = JSON.parse(init.body);
    return { ok: true };
  };
  assert.equal((await call({ ...good, name: "Dana\r\nBcc: x@example.com" })).status, 200);
  assert.equal(sent.reply_to, "dana@example.com");
  assert.ok(!/[\r\n]/.test(sent.subject));
  assert.match(sent.subject, /^Internship/);
});

test("drops bot messages without sending", async () => {
  process.env.RESEND_API_KEY = "test";
  globalThis.fetch = async () => assert.fail("must not send");
  assert.equal((await call({ ...good, website: "spam" })).status, 200);
});

test("limits repeat senders and reports provider errors", async () => {
  process.env.RESEND_API_KEY = "test";
  globalThis.fetch = async () => ({ ok: false, status: 500, text: async () => "down" });
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await call(good, { ip: "2.2.2.2" })).status);
  assert.deepEqual(codes, [502, 502, 502, 502, 502, 429]);
});
