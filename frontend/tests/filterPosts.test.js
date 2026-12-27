import test from "node:test";
import assert from "node:assert/strict";
import { filterPosts } from "../utils/filterPosts.js";

const first = {
  author: "Raj",
  text: "First post",
  likes: [],
  comments: ["hi"],
};
const second = { author: "Sam", text: "Morning", likes: ["Raj"], comments: [] };
const posts = Object.freeze([first, second]);
const select = (filter, query = "") => filterPosts(posts, filter, query, "Raj");
test("find by handle", () =>
  assert.deepEqual(select("All Posts", "@rAJ"), [first]));
test("filter trimmed text", () =>
  assert.deepEqual(select("All Posts", " MORNING "), [second]));
test("liked by me", () => assert.deepEqual(select("Liked"), [second]));
test("only my posts", () => assert.deepEqual(select("My Posts"), [first]));
test("sort a copy by likes", () =>
  assert.deepEqual(select("Most Liked"), [second, first]));
test("most comments first", () =>
  assert.deepEqual(filterPosts([second, first], "Most Commented", "", "Raj"), [
    first,
    second,
  ]));
