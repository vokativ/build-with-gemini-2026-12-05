/**
 * Genie Grimoire Express server (Node 22 ESM).
 * Serves `/api/*` and, in production, the static Vite `dist/` bundle.
 */

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import castRouter from "./routes/cast.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const IS_PROD = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "4mb" }));

// API routes
app.use("/api", castRouter);

// Serve static Vite build in production
if (IS_PROD && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

// Generic safe error handler (never echo headers or secrets)
app.use((_err, _req, res, _next) => {
  res.status(500).json({ ok: false, error: "Internal server error" });
});

app.listen(PORT, () => {
  console.info(
    JSON.stringify({
      event: "server_started",
      port: PORT,
      env: process.env.NODE_ENV || "development",
      servingDist: IS_PROD && fs.existsSync(DIST_DIR),
    })
  );
});
