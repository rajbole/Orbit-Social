import test from "node:test";
import assert from "node:assert/strict";
import { credentials, content } from "./validation.js";
const account = {
  username: "raj",
  email: " Raj@example.com ",
  password: "12345678",
};
test("normalize email", () =>
  assert.equal(credentials(account, true).email, "raj@example.com"));
test("bad username", () =>
  assert.throws(() => credentials({ ...account, username: "!" }, true)));
test("password length", () =>
  assert.throws(() => credentials({ ...account, password: "abc" }, true)));
test("reject empty post", () => assert.throws(() => content({ text: "   " })));
test("reject oversize post", () =>
  assert.throws(() => content({ text: "a".repeat(2001) })));
test("trim text", () => assert.equal(content({ text: " good " }).text, "good"));
test("reject unsafe image format", () =>
  assert.throws(() => content({ image: "data:text/html;base64,aGVsbG8=" })));
test("ignore forged identity", () =>
  assert.deepEqual(content({ text: "a", author: "other" }), {
    text: "a",
    image: "",
  }));
