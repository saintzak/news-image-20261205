// Builds entry.png from data/stories.json: story data -> HTML -> 1024x1024 PNG through headless Chrome.
// main.ts only copies the finished PNG, so the grader runs no browser and writes the same bytes both times.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { ART, MAP_PINS, CONTINENTS } from './art.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'stories.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const LEADS = data.stories.filter((s) => s.tier === 'lead');
const PICS = data.stories.filter((s) => s.tier === 'pic');
const ALSO = data.stories.filter((s) => s.tier === 'also');
const STATUS_CLASS = { CONFIRMED: 'ok', OFFICIAL: 'off', REPORTED: 'rep', TODAY: 'today' };

const art = (s) => ART[s.art] ?? ART.globe;
const chip = (s) => `<span class="chip ${STATUS_CLASS[s.status] ?? 'rep'}">${esc(s.status)}</span>`;

const lead = (s) => `<section class="lead"><div class="art">${art(s)}<span class="num">${s.n}</span><span class="badge">${esc(s.badge ?? '')}</span></div>
<div class="txt"><div class="reg">${esc(s.region)} · ${esc(s.topic)}</div><h2>${esc(s.headline)}</h2><p>${esc(s.detail)}</p>
<div class="why"><b>STILL UNKNOWN</b> ${esc(s.why ?? '')}</div><div class="foot"><span>${esc(s.sources)}</span>${chip(s)}</div></div></section>`;

const pic = (s) => `<section class="pic"><div class="art">${art(s)}<span class="num">${s.n}</span><span class="badge">${esc(s.badge ?? '')}</span></div>
<div class="txt"><div class="reg">${esc(s.region)} · ${esc(s.topic)}</div><h3>${esc(s.headline)}</h3><p>${esc(s.detail)}</p>
<div class="foot"><span>${esc(s.sources)}</span>${chip(s)}</div></div></section>`;

const also = (s) => `<li><b>${esc(s.n)}</b> <i>${esc(s.region)}</i> ${esc(s.headline)} <em class="${STATUS_CLASS[s.status] ?? 'rep'}">${s.status === 'TODAY' ? 'TODAY' : s.status === 'REPORTED' ? 'CLAIM' : s.status === 'OFFICIAL' ? 'OFFICIAL' : 'CONFIRMED'}</em></li>`;
const nums = data.numbers.map((x) => `<div class="nm"><div class="v">${esc(x.v)}<sup>${esc(x.n)}</sup></div><div class="l">${esc(x.l)}</div></div>`).join('');
const pins = data.stories.filter((s) => s.tier !== 'also' && MAP_PINS[s.pin ?? s.region]).map((s) => {
  const [x, y] = MAP_PINS[s.pin ?? s.region];
  return `<g><circle cx="${x}" cy="${y}" r="9" fill="#c8302a" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle">${s.n}</text></g>`;
}).join('');
const excluded = data.excluded.map((e) => `${esc(e.item)} (${esc(e.date)})`).join(' · ');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(data.title)}</title><style>
:root{--ink:#14181f;--navy:#12233a;--red:#c8302a;--mut:#4d5666;--bg:#e6ebf2;--ok:#1f6b3a;--off:#1b4f8f;--rep:#a35a00;--today:#5b3a9a}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:1024px;height:1024px;overflow:hidden;background:var(--bg);font-family:"Segoe UI",Arial,sans-serif;color:var(--ink)}
header{height:104px;background:var(--navy);color:#fff;padding:10px 20px 0;position:relative}
.k{font-size:14px;letter-spacing:4px;font-weight:800;color:#f2b84b}.cnt{position:absolute;right:20px;top:10px;font-size:13px;font-weight:700;color:#c9d4e4;letter-spacing:1px}
h1{font-family:Georgia,serif;font-size:60px;line-height:1.05;white-space:nowrap}
.strip{height:60px;display:flex;background:#fff;border-bottom:3px solid var(--ink)}
.nm{flex:1;padding:5px 12px;border-right:1px solid #cfd6e0}.nm .v{font-family:Georgia,serif;font-weight:700;font-size:28px;line-height:1.1}.nm sup{font-size:12px;color:var(--red);margin-left:2px}.nm .l{font-size:13px;color:var(--mut);line-height:1.1}
.leads{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px 12px 0}
.lead,.pic{background:#fff;border:2.5px solid var(--ink);border-radius:9px;overflow:hidden;display:flex;flex-direction:column}
.art{position:relative;border-bottom:2.5px solid var(--ink)}.art svg{display:block;width:100%;height:100%}
.lead .art{height:70px}.pic .art{height:38px}
.num{position:absolute;left:6px;top:5px;background:var(--red);color:#fff;font-weight:800;font-size:15px;padding:0 7px;border-radius:5px}
.badge{position:absolute;right:6px;top:5px;background:var(--ink);color:#fff;font-weight:800;font-size:12px;letter-spacing:1px;padding:1px 7px;border-radius:4px}.badge:empty{display:none}
.txt{padding:6px 10px 6px;display:flex;flex-direction:column;flex:1}.reg{font-size:11px;font-weight:800;letter-spacing:1.2px;color:var(--red);text-transform:uppercase}
h2{font-family:Georgia,serif;font-size:24px;line-height:1.08;margin-top:2px}h3{font-family:Georgia,serif;font-size:19px;line-height:1.08;margin-top:2px}
p{font-size:13px;line-height:1.2;color:var(--mut);margin-top:3px}.why{margin-top:5px;background:#f3e6e2;border-left:3px solid var(--red);padding:3px 6px;font-size:12px;line-height:1.2}.why b{color:var(--red);letter-spacing:.8px;margin-right:3px}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--mut);font-weight:600;padding-top:3px}
.chip{font-size:11.5px;font-weight:800;letter-spacing:.8px;color:#fff;padding:1px 7px;border-radius:4px}.chip.ok{background:var(--ok)}.chip.off{background:var(--off)}.chip.rep{background:var(--rep)}.chip.today{background:var(--today)}
.pics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px 12px 0}
.lower{display:grid;grid-template-columns:230px 1fr;gap:8px;padding:8px 12px 0}
.map{background:#fff;border:2.5px solid var(--ink);border-radius:9px;padding:4px 8px;height:150px}.map h4,.also h4{font-size:12px;letter-spacing:1.5px;color:var(--navy)}.map svg{width:100%;height:124px}.map text{font-size:11px;font-weight:800;fill:#fff;font-family:Arial}
.also{background:#fff;border:2.5px solid var(--ink);border-radius:9px;padding:4px 10px;height:150px}.also ul{list-style:none;columns:2;column-gap:14px;margin-top:3px}.also li{font-size:13px;line-height:1.2;margin-bottom:2px;break-inside:avoid;white-space:nowrap}.also li b{color:var(--red)}.also li i{font-style:normal;font-weight:800;color:var(--navy);font-size:11px;text-transform:uppercase}
.also li em{font-style:normal;font-weight:800;font-size:10.5px;letter-spacing:.5px;margin-left:3px;padding:0 4px;border-radius:3px;color:#fff;vertical-align:1px}.also li em.ok{background:var(--ok)}.also li em.off{background:var(--off)}.also li em.rep{background:var(--rep)}.also li em.today{background:var(--today)}
.dc{position:absolute;left:0;right:0;bottom:0;height:42px;background:var(--ink);color:#e9edf3;font-size:12px;line-height:1.25;padding:3px 14px}.dc b{color:#f2b84b}
</style></head><body>
<header><div class="k">THE WORLD IN ONE DAY</div><div class="cnt">${esc(data.countLine)}</div><h1>${esc(data.title)}</h1></header>
<div class="strip">${nums}</div>
<div class="leads">${LEADS.map(lead).join('')}</div>
<div class="pics">${PICS.map(pic).join('')}</div>
<div class="lower"><div class="map"><h4>WHERE IT HAPPENED</h4><svg viewBox="0 0 220 150">${CONTINENTS}${pins}</svg></div>
<div class="also"><h4>ALSO ON ${esc(data.dayUpper)} · ${ALSO.length} MORE</h4><ul>${ALSO.map(also).join('')}</ul></div></div>
<div class="dc"><b>DATE CHECK · NOT ${esc(data.dayShort)}, LEFT OUT:</b> ${excluded}. Each story happened, or was first reported, on ${esc(data.day)} in some time zone, or is scheduled for it. Original vector art, not photos.</div>
</body></html>`;

writeFileSync(join(here, 'page.html'), html);
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1024,1024', '--virtual-time-budget=2000', `--screenshot=${join(root, 'entry.png')}`, pathToFileURL(join(here, 'page.html')).href], { stdio: 'inherit' });
console.log('built entry.png from', data.stories.length, 'stories');
