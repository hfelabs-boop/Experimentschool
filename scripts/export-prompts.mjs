// Writes every prompt in core/prompts.js to prompts/<key>.md
// Run from the repo root:  node scripts/export-prompts.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const window = {};
new Function('window', readFileSync('core/prompts.js', 'utf8'))(window);
mkdirSync('prompts', { recursive: true });
const titles = {
  master: 'Master prompt — the ten blocks every experiment needs', pvt: 'L1 · PVT (psychomotor vigilance)', nback: 'L1 · N-back working memory',
  stroop: 'L1 · Stroop with mouse tracking', dual: 'L2 · Dual task: tracking + detection response task', rotation: 'L3 · Mental rotation (Three.js)',
  scene: 'L4 · 3D search scene with fidelity levels', osm: 'L5 · OpenStreetMap world with layers', border: 'L6 · Border lookout (real map, classification)', rover: 'L7 · Embed a finished simulator and measure it from outside', kit: 'Layer · Shared toolkit (ExpKit)',
  config: 'Layer · Settings and presets', measure: 'Layer · Behaviour measurement', mouse: 'Layer · Mouse kinematics', heatmap: 'Layer · Heatmap',
  export: 'Layer · Data and export', debrief: 'Layer · Debrief screen', layers: 'Layer · Layer interface', fidelity: 'Layer · Visual fidelity ladder',
  tweak: 'Tuning · Change one thing', bugfix: 'Tuning · Bug fix', validate: 'Tuning · Validate before data collection', repo: 'Repo organisation'
};
let n = 0;
for (const [k, v] of Object.entries(window.LAB_PROMPTS)) { writeFileSync(`prompts/${k}.md`, `# ${titles[k] || k}\n\n\`\`\`text\n${v}\n\`\`\`\n`); n++; }
console.log(`wrote ${n} prompt files`);
