// Checks members.json. Used on pull requests.
//   node scripts/validate.mjs                      shape only
//   node scripts/validate.mjs --base old.json      also visit the sites that were added or changed
//   node scripts/validate.mjs --all                also visit every site
//   --file path                                    check a file other than ./members.json
import { readFileSync } from "node:fs";
import { validateShape, checkSite } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const file = opt("--file") ?? "members.json";

let members;
try {
  members = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`${file} is not valid JSON: ${e.message}`);
  process.exit(1);
}

const errors = validateShape(members);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${members.length} members, format is valid.`);

let toVisit = [];
if (args.includes("--all")) toVisit = members;
else if (opt("--base")) {
  const before = new Set(JSON.parse(readFileSync(opt("--base"), "utf8")).map((m) => JSON.stringify(m)));
  toVisit = members.filter((m) => !before.has(JSON.stringify(m)));
}

let failed = false;
for (const m of toVisit) {
  const { status, reason } = await checkSite(m.url);
  console.log(`${status.toUpperCase().padEnd(7)} ${m.url}: ${reason}`);
  if (status === "broken") failed = true;
}
if (failed) {
  console.error("\nA site failed its check. Make sure it is live and has the widget on the page you listed.");
  process.exit(1);
}
