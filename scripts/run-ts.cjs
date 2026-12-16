// Run a TypeScript file with the project's "@/..." imports, e.g. node scripts/run-ts.cjs scripts/audit-quiz.ts
const path = require("path");
const root = path.resolve(__dirname, "..");
const jiti = require("jiti")(__filename, { alias: { "@": root }, interopDefault: true });
jiti(path.resolve(process.argv[2]));
