// Next.js leaves the browser's files out of its standalone server, expecting a CDN to serve them.
// Until launch there is none, so they go in too.
import { cpSync } from "node:fs";

cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
cpSync("public", ".next/standalone/public", { recursive: true });
