import { ROUTES } from "./data/treks/routes";
for (const id of Object.keys(ROUTES).filter(k=>k.startsWith(process.argv[2]))) { const r=ROUTES[id]; console.log("\n"+id); for (const s of r.stops) console.log("  ", s.name, s.alt, s.kind, JSON.stringify(s.days)); }
