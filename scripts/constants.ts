import path from "node:path";
import { BASE_PATH } from "../src/constants.ts";

export function getSiteURL(cloudflarePages: string | undefined): string {
  const origin =
    cloudflarePages === "1" ? "https://hywang.dev" : "https://hywan9.github.io";
  return origin + BASE_PATH;
}

export const SITE_URL = getSiteURL(process.env["CF_PAGES"]);

export const REPO_ROOT = path.resolve(import.meta.dirname, "..");
