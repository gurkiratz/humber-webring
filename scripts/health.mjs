// Weekly check of every member's site. Run by .github/workflows/health.yml.
// Broken site, no open issue      -> open an issue that tags the member.
// Broken for 4 weeks or more      -> open a pull request that removes the member.
// Working again                   -> close the issue.
// Needs the gh CLI, GH_TOKEN, and a git checkout that can push.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { checkSite, norm } from "./lib.mjs";

const LABEL = "broken-site";
const GRACE_DAYS = 28;
const dryRun = process.argv.includes("--dry-run");

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8" }).trim();
const gh = (...args) => (dryRun ? (console.log("  [dry run] gh", args.join(" ")), "") : run("gh", args));
const git = (...args) => (dryRun ? (console.log("  [dry run] git", args.join(" ")), "") : run("git", args));

const members = JSON.parse(readFileSync("members.json", "utf8"));
const title = (m) => `Broken site: ${norm(m.url)}`;

const open = dryRun
  ? []
  : JSON.parse(run("gh", ["issue", "list", "--label", LABEL, "--state", "open", "--limit", "500", "--json", "number,title,createdAt"]));
const issueFor = new Map(open.map((i) => [i.title, i]));

const toRemove = [];
for (const m of members) {
  const { status, reason } = await checkSite(m.url);
  const issue = issueFor.get(title(m));
  issueFor.delete(title(m));
  console.log(`${status.toUpperCase().padEnd(7)} ${m.url}: ${reason}`);

  if (status === "ok" && issue) {
    gh("issue", "close", String(issue.number), "--comment", "The site and its widget are working again. Thanks for fixing it!");
  } else if (status === "broken" && !issue) {
    gh("issue", "create", "--label", LABEL, "--title", title(m), "--body",
      `Hi @${m.github}, the weekly check could not confirm that ${m.url} is still part of the ring: ${reason}.\n\n` +
      `A broken site breaks the "next" and "previous" links for visitors coming from your neighbours. ` +
      `Please get the site loading again with the webring widget on it. This issue closes by itself once the check passes.\n\n` +
      `If it is still failing after ${GRACE_DAYS} days, a pull request will be opened to remove the site. You are welcome to rejoin any time.`);
  } else if (status === "broken" && issue) {
    const days = (Date.now() - new Date(issue.createdAt)) / 86_400_000;
    if (days >= GRACE_DAYS) toRemove.push({ m, issue, reason });
  }
}

// Issues for sites that are no longer in the ring.
for (const issue of issueFor.values())
  gh("issue", "close", String(issue.number), "--comment", "This site is no longer listed in members.json.");

for (const { m, issue, reason } of toRemove) {
  const branch = `remove-${m.github.toLowerCase()}-${issue.number}`;
  if (!dryRun && run("gh", ["pr", "list", "--head", branch, "--state", "open", "--json", "number", "--jq", "length"]) !== "0") continue;
  git("checkout", "-B", branch, "origin/main");
  const kept = JSON.parse(readFileSync("members.json", "utf8")).filter((x) => norm(x.url) !== norm(m.url));
  if (!dryRun) writeFileSync("members.json", JSON.stringify(kept, null, 2) + "\n");
  git("commit", "-am", `Remove ${m.name} (site broken for ${GRACE_DAYS}+ days)`);
  git("push", "--force", "origin", branch);
  gh("pr", "create", "--head", branch, "--base", "main",
    "--title", `Remove ${m.name} (site broken for ${GRACE_DAYS}+ days)`,
    "--body", `${m.url} has failed the weekly check since #${issue.number} was opened: ${reason}.\n\nCloses #${issue.number}`);
  git("checkout", "main");
}
