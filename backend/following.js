import { check } from "./validation.js";

// Store canonical public usernames. Older accounts start with an empty list.
export function followService(users) {
  async function list(actor) {
    const user = await users.findOne(
      { username: actor },
      { projection: { following: 1 } },
    );
    check(user, "Please sign in again.", 401);
    return user.following ?? [];
  }
  async function set(actor, username, following) {
    check(
      typeof username === "string" &&
        /^[a-zA-Z0-9_]{3,24}$/.test(username) &&
        typeof following === "boolean",
      "Invalid follow request.",
    );
    check(actor !== username, "You cannot follow yourself.");
    check(
      await users.findOne(
        { usernameKey: username.toLowerCase(), username },
        { projection: { _id: 1 } },
      ),
      "User not found.",
      404,
    );
    const change = following
      ? { $addToSet: { following: username } }
      : { $pull: { following: username } };
    const row = await users.findOneAndUpdate({ username: actor }, change, {
      returnDocument: "after",
      projection: { following: 1 },
    });
    check(row, "Please sign in again.", 401);
    return row.following ?? [];
  }
  return { list, set };
}
