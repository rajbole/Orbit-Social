import { followService } from "./following.js";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { MongoClient, ObjectId } from "mongodb";
import { check, content, credentials } from "./validation.js";

const {
  MONGODB_URI,
  JWT_SECRET,
  CLIENT_URL = "http://localhost:5173",
  PORT = 4000,
} = process.env;
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32)
  throw Error("Set MONGODB_URI and a random JWT_SECRET of 32+ characters.");
const client = await new MongoClient(MONGODB_URI).connect();
const db = client.db();
const users = db.collection("users"),
  posts = db.collection("posts");
await users.createIndex({ email: 1 }, { unique: true });
await users.createIndex({ usernameKey: 1 }, { unique: true });
const app = express();
app.disable("x-powered-by");
if (process.env.RENDER) app.set("trust proxy", 1);
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "1500kb" }));
app.get("/health", async (req, res) => {
  await db.command({ ping: 1 });
  res.json({ ok: true });
});
app.use(
  "/auth",
  rateLimit({
    windowMs: 900000,
    limit: 35,
    message: { error: "Too many attempts. Try later." },
  }),
);
app.post("/auth/signup", async (req, res) => {
  const { email, password, username } = credentials(req.body, true);
  await users.insertOne({
    email,
    username,
    usernameKey: username.toLowerCase(),
    following: [],
    passwordHash: await bcrypt.hash(password, 12),
  });
  res.status(201).json({ username });
});
app.post("/auth/login", async (req, res) => {
  const { email, password } = credentials(req.body, false);
  const user = await users.findOne({ email });
  check(
    user && (await bcrypt.compare(password, user.passwordHash)),
    "Email or password is incorrect.",
    401,
  );
  const token = jwt.sign({ username: user.username }, JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: "12h",
  });
  res.json({ username: user.username, token });
});
function auth(req, res, next) {
  try {
    req.actor = jwt.verify(
      (req.get("Authorization") || "").replace(/^Bearer /, ""),
      JWT_SECRET,
      { algorithms: ["HS256"] },
    ).username;
  } catch {
    return res.status(401).json({ error: "Please sign in again." });
  }
  next();
}
function id(value) {
  check(
    typeof value === "string" && /^[a-f0-9]{24}$/i.test(value),
    "Invalid ID.",
  );
  return new ObjectId(value);
}
// Return only lightweight feed metadata. The browser fetches photos lazily.
const follows = followService(users);
app.get("/following", auth, async (req, res) =>
  res.json({ following: await follows.list(req.actor) }),
);
app.put("/following", auth, async (req, res) =>
  res.json({
    following: await follows.set(
      req.actor,
      req.body?.username,
      req.body?.following,
    ),
  }),
);
app.get("/following/posts", auth, async (req, res) =>
  sendFeed(req, res, await follows.list(req.actor)),
);
app.get("/posts", async (req, res) => sendFeed(req, res));
async function sendFeed(req, res, authors) {
  const filter =
    req.query.before === undefined
      ? {}
      : { _id: { $lt: id(req.query.before) } };
  if (authors) filter.author = { $in: authors };
  const rows = await posts
    .find(filter, { projection: { image: 0 } })
    .sort({ _id: -1 })
    .limit(9)
    .toArray();
  const items = rows.slice(0, 8);
  res.json({ items, next: rows.length > 8 ? items.at(-1)._id : null });
}
app.get("/posts/:id/image", async (req, res) => {
  const row = await posts.findOne(
    { _id: id(req.params.id) },
    { projection: { image: 1 } },
  );
  check(row?.image, "Photo unavailable.", 404);
  res
    .set({
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    })
    .type("image/jpeg")
    .send(Buffer.from(row.image.split(",")[1], "base64"));
});
app.post("/posts", auth, async (req, res) => {
  const { text, image } = content(req.body);
  const post = {
    _id: new ObjectId(),
    author: req.actor,
    text,
    hasImage: !!image,
    likes: [],
    comments: [],
    createdAt: new Date(),
  };
  await posts.insertOne({ ...post, image });
  res.status(201).json(post);
});
// Atomic updates preserve other users' changes. Repeating the same like is safe.
async function change(req, res, update) {
  const row = await posts.findOneAndUpdate({ _id: id(req.params.id) }, update, {
    returnDocument: "after",
    projection: { image: 0 },
  });
  check(row, "Post not found.", 404);
  res.json(row);
}
app.put("/posts/:id/like", auth, async (req, res) => {
  const liked = req.body?.liked;
  check(typeof liked === "boolean", "Specify liked as true or false.");
  await change(
    req,
    res,
    liked
      ? { $addToSet: { likes: req.actor } }
      : { $pull: { likes: req.actor } },
  );
});
app.post("/posts/:id/comments", auth, async (req, res) => {
  const text = req.body?.text;
  check(
    typeof text === "string" && text.trim() && text.trim().length <= 500,
    "Use 1–500 characters.",
  );
  await change(req, res, {
    $push: {
      comments: {
        _id: new ObjectId(),
        author: req.actor,
        text: text.trim(),
        createdAt: new Date(),
      },
    },
  });
});
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return res
      .status(409)
      .json({ error: "Email or username already registered." });
  if (err.status === 413)
    return res.status(413).json({ error: "Photo too large." });
  res.status(err.status || 500).json({
    error:
      err.publicMessage ||
      (err.status === 400 ? "Invalid request." : "Request failed. Try again."),
  });
});
app.listen(PORT, () => console.log("Orbit API on port", PORT));
