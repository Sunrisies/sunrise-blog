import { execFileSync } from "node:child_process";
import { browser, diagrams } from "./diagrams.mjs";

function build(staticDiagrams) {
  execFileSync(process.execPath, ["node_modules/astro/bin/astro.mjs", "build", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: { ...process.env, PUBLIC_STATIC_DIAGRAMS: staticDiagrams ? "1" : "0" },
  });
}

build(Boolean(browser));
if (browser) {
  try {
    await diagrams((process.env.BASE_PATH || "/").replace(/\/+$/, ""));
  } catch (error) {
    console.warn("Falling back to client-side Mermaid:", error.message);
    build(false);
  }
}
execFileSync(process.execPath, ["scripts/content.mjs", "--exclude-drafts"], { stdio: "inherit" });
await import("./og.mjs");
await import("./images.mjs");
await import("./legacy.mjs");
