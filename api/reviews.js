import crypto from "node:crypto";

const REDIS_KEY = "zulmat_store:reviews";
const MAX_REVIEWS = 200;

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCmd(args) {
  const { url, token } = getRedisConfig();
  if (!url || !token) throw new Error("Redis not configured");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`Redis HTTP ${res.status}`);
  const data = await res.json();
  return data.result;
}

async function readReviews() {
  const raw = await redisCmd(["GET", REDIS_KEY]);
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeReviews(list) {
  await redisCmd(["SET", REDIS_KEY, JSON.stringify(list.slice(0, MAX_REVIEWS))]);
}

function cleanStr(v, maxLen) {
  return String(v || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

function toPublic(r) {
  const { editToken, ...pub } = r;
  return pub;
}

function isAuthorized(target, body) {
  const tok = cleanStr(body.editToken, 128);
  if (tok && target.editToken && tok === target.editToken) return true;
  const adminKey = process.env.BETA_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "";
  if (adminKey && body.adminPassword && body.adminPassword === adminKey) return true;
  return false;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  try {
    if (req.method === "GET") {
      const reviews = await readReviews();
      return res.status(200).json({ ok: true, reviews: reviews.map(toPublic) });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});

    if (req.method === "POST") {
      const name = cleanStr(body.name, 40);
      const text = cleanStr(body.text, 500);
      const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
      const allowedColors = ["#7C3AED", "#1A73E8", "#0F9D58", "#E37400", "#D93025", "#00897B"];
      const color = allowedColors.includes(body.color) ? body.color : allowedColors[0];

      if (!name || !text) {
        return res.status(400).json({ ok: false, error: "Name and review text are required" });
      }

      const now = new Date();
      const dd = String(now.getUTCDate()).padStart(2, "0");
      const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
      const yy = String(now.getUTCFullYear()).slice(-2);
      const initials = name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "ZU";
      const editToken = crypto.randomBytes(16).toString("hex");

      const review = {
        id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        initials,
        color,
        rating,
        date: `${dd}/${mm}/${yy}`,
        text,
        helpful: 0,
        editToken,
      };

      const reviews = await readReviews();
      reviews.unshift(review);
      await writeReviews(reviews);
      return res.status(201).json({
        ok: true,
        review: toPublic(review),
        editToken,
        reviews: reviews.slice(0, MAX_REVIEWS).map(toPublic),
      });
    }

    if (req.method === "PUT") {
      const id = cleanStr(body.id, 64);
      const name = cleanStr(body.name, 40);
      const text = cleanStr(body.text, 500);
      const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
      if (!id || !name || !text) {
        return res.status(400).json({ ok: false, error: "Invalid update payload" });
      }
      const reviews = await readReviews();
      const target = reviews.find((r) => r.id === id);
      if (!target) return res.status(404).json({ ok: false, error: "Review not found" });
      if (!isAuthorized(target, body)) {
        return res.status(403).json({ ok: false, error: "Not authorized to edit this review" });
      }
      target.name = name;
      target.initials = name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "ZU";
      target.text = text;
      target.rating = rating;
      target.edited = true;
      await writeReviews(reviews);
      return res.status(200).json({
        ok: true,
        review: toPublic(target),
        reviews: reviews.slice(0, MAX_REVIEWS).map(toPublic),
      });
    }

    if (req.method === "DELETE") {
      const id = cleanStr(body.id || req.query?.id, 64);
      if (!id) return res.status(400).json({ ok: false, error: "Review ID required" });
      const reviews = await readReviews();
      const idx = reviews.findIndex((r) => r.id === id);
      if (idx === -1) return res.status(404).json({ ok: false, error: "Review not found" });
      if (!isAuthorized(reviews[idx], body)) {
        return res.status(403).json({ ok: false, error: "Not authorized to delete this review" });
      }
      reviews.splice(idx, 1);
      await writeReviews(reviews);
      return res.status(200).json({ ok: true, reviews: reviews.slice(0, MAX_REVIEWS).map(toPublic) });
    }

    if (req.method === "PATCH") {
      const id = cleanStr(body.id, 64);
      const delta = Number(body.delta) === -1 ? -1 : Number(body.delta) === 1 ? 1 : 0;
      if (!id || delta === 0) {
        return res.status(400).json({ ok: false, error: "Invalid vote payload" });
      }
      const reviews = await readReviews();
      const target = reviews.find((r) => r.id === id);
      if (!target) return res.status(404).json({ ok: false, error: "Review not found" });
      target.helpful = Math.max(0, (Number(target.helpful) || 0) + delta);
      await writeReviews(reviews);
      return res.status(200).json({ ok: true, helpful: target.helpful });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Storage unavailable" });
  }
}
