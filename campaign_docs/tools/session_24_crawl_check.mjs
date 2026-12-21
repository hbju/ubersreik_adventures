// Sanity check for the Session 24 crawl graph: ids, connectivity, and best-route costs in ticks.
import { NODES, EDGES, EDGE_TYPES, KEY_ROUTES } from "./data/session_24_crawl.mjs";

const byId = new Map(NODES.map((n) => [n.id, n]));
const problems = [];
if (byId.size !== NODES.length) problems.push("duplicate node id");
for (const [a, b, type] of EDGES) {
  if (!byId.has(a) || !byId.has(b)) problems.push(`unknown node in edge ${a}-${b}`);
  if (!EDGE_TYPES[type]) problems.push(`unknown edge type ${type} in ${a}-${b}`);
}

const adj = new Map(NODES.map((n) => [n.id, []]));
for (const [a, b, type, cost, opt] of EDGES) {
  adj.get(a).push({ to: b, cost, type, hidden: !!opt.hidden });
  if (!opt.oneway) adj.get(b).push({ to: a, cost, type, hidden: !!opt.hidden });
}

// Cheapest route: edge costs plus the first-entry cost of every node entered (start excluded).
export function route(from, to, { withEvents = true, allowHidden = true } = {}) {
  const dist = new Map([[from, 0]]);
  const prev = new Map();
  const open = new Set([from]);
  while (open.size) {
    let u = null;
    for (const id of open) if (u === null || dist.get(id) < dist.get(u)) u = id;
    open.delete(u);
    if (u === to) break;
    for (const e of adj.get(u)) {
      if (e.hidden && !allowHidden) continue;
      const d = dist.get(u) + e.cost + (withEvents ? byId.get(e.to).cost : 0);
      if (!dist.has(e.to) || d < dist.get(e.to)) { dist.set(e.to, d); prev.set(e.to, u); open.add(e.to); }
    }
  }
  if (!dist.has(to)) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]));
  return { ticks: dist.get(to), steps: path.length - 1, path };
}

const isMain = process.argv[1] && process.argv[1].endsWith("session_24_crawl_check.mjs");
if (isMain) {
  const reach = route("G1", "G1") && NODES.filter((n) => !route("G1", n.id));
  if (reach.length) problems.push(`unreachable: ${reach.map((n) => n.id).join(", ")}`);
  console.log(`${NODES.length} nodes, ${EDGES.length} edges`);
  const zones = {};
  for (const n of NODES) zones[n.zone] = (zones[n.zone] || 0) + 1;
  console.log("per zone:", JSON.stringify(zones));
  console.log("dead ends:", NODES.filter((n) => adj.get(n.id).length === 1).map((n) => n.id).join(", "));
  for (const [a, b, label] of KEY_ROUTES) {
    const bare = route(a, b, { withEvents: false });
    const full = route(a, b);
    const open = route(a, b, { allowHidden: false });
    console.log(`${label}: ${bare.ticks} ticks walking, ${full.ticks} with events (${full.steps} steps) via ${full.path.join(" > ")}${open ? ` | without hidden ways: ${open.ticks}` : " | impossible without hidden ways"}`);
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join("; ")}` : "graph OK");
}
