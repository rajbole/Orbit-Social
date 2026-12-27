// Run only on a disposable local database. These records are deliberately persistent.
import assert from "node:assert/strict";
const url = "http://localhost:4000";
async function call(
  path,
  body,
  token,
  status = 200,
  method = body ? "POST" : "GET",
) {
  const r = await fetch(url + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, status, path + " returned " + r.status);
  return r.json();
}
async function account(prefix) {
  const username = prefix + Date.now();
  const data = {
    username,
    email: username + "@example.com",
    password: crypto.randomUUID(),
  };
  await call("/auth/signup", data, null, 201);
  await call("/auth/signup", data, null, 409);
  return call("/auth/login", data);
}
const a = await account("a"),
  b = await account("b");
await call("/posts", { text: "x" }, null, 401);
await call("/posts", { text: "  " }, a.token, 400);
const image =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDi6KKK+ZP3E//Z";
const picture = await call("/posts", { image }, a.token, 201);
assert.equal(
  (await fetch(url + "/posts/" + picture._id + "/image")).headers.get(
    "content-type",
  ),
  "image/jpeg",
);
await call("/posts", { image, text: "photo" }, a.token, 201);
for (let i = 0; i < 7; i++)
  await call("/posts", { text: "post " + i }, a.token, 201);
const { items, next } = await call("/posts");
assert.equal(items.length, 8);
assert.ok(next);
assert.equal((await call("/posts?before=" + next)).items[0]._id, picture._id);
const path = "/posts/" + items[0]._id;
for (const liked of [true, true, false]) {
  const result = await call(path + "/like", { liked }, b.token, 200, "PUT");
  assert.deepEqual(result.likes, liked ? [b.username] : []);
}
const updated = await call(
  path + "/comments",
  { text: "Hello", author: a.username },
  b.token,
);
assert.equal(updated.comments[0].author, b.username);
console.log("Two-user smoke test passed");
for (const following of [true, true, false]) {
  const res = await call(
    "/following",
    { username: a.username, following },
    b.token,
    200,
    "PUT",
  );
  assert.deepEqual(res.following, following ? [a.username] : []);
  const page = await call("/following/posts", undefined, b.token);
  assert.equal(page.items.length, following ? 8 : 0);
}
console.log("Follow and unfollow passed");
