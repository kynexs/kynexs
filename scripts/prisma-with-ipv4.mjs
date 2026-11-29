/**
 * Prisma's schema engine can pick a dead Neon AAAA and fail with P1001.
 * Resolve an A record and pass hostaddr so the engine dials IPv4.
 * Runtime Prisma Client (pg adapter) does not need this.
 */
import "dotenv/config";
import { lookup } from "node:dns/promises";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const hostname = new URL(url.replace(/^postgresql(s)?:/, "http:")).hostname;
const { address } = await lookup(hostname, { family: 4 });
const withHostaddr = /[?&]hostaddr=/.test(url)
  ? url
  : `${url}${url.includes("?") ? "&" : "?"}hostaddr=${address}`;

const require = createRequire(import.meta.url);
const prismaCli = require.resolve("prisma/build/index.js");
const child = spawn(process.execPath, [prismaCli, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: withHostaddr },
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
