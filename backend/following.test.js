import { followService } from "./following.js";
import test from "node:test";
import assert from "node:assert/strict";
const calls = [];
const api = followService({
  findOne: async ({ username }) =>
    ["Raj", "Meera"].includes(username) ? { username } : null,
  findOneAndUpdate: async (filter, change) => {
    calls.push({ filter, change });
    return { following: change.$addToSet ? ["Meera"] : [] };
  },
});
test("existing accounts start empty", async () =>
  assert.deepEqual(await api.list("Raj"), []));
test("reject self follow", async () =>
  assert.rejects(api.set("Raj", "Raj", true), { status: 400 }));
test("reject unknown author", async () =>
  assert.rejects(api.set("Raj", "Unknown", true), { status: 404 }));
test("require boolean", async () =>
  assert.rejects(api.set("Raj", "Meera", "false"), { status: 400 }));
test("atomic updates on actor only", async () => {
  assert.deepEqual(await api.set("Raj", "Meera", true), ["Meera"]);
  assert.deepEqual(await api.set("Raj", "Meera", false), []);
  assert.deepEqual(calls, [
    {
      filter: { username: "Raj" },
      change: { $addToSet: { following: "Meera" } },
    },
    { filter: { username: "Raj" }, change: { $pull: { following: "Meera" } } },
  ]);
});
