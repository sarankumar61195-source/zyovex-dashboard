// Zyovex Dashboard: reads status.json from the public GitHub repo, keeps the last good copy for offline use.
(() => {
"use strict";
// Where the live status file lives. Change these two if the repo moves.
const REPO = "sarankumar61195-source/zyovex-dashboard";
const BRANCH = "main";
const LIVE_URL = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/status.json`;
const CACHE_KEY = "zyovex.status.v1";
const CHECK_KEY = "zyovex.checked.v1";

const STAGES = ["Idea","Plan","Build","Test","Launch"];
const WHO = {you:"Waiting on you",claude:"Claude is on it",hold:"On hold",done:"Done"};
const IC = {
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 pause:'<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
 code:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
 rocket:'<path d="M9 15l-3-3c1.5-4.5 5-8 11-9-1 6-4.5 9.5-8 12z"/><path d="M6 12l-2 1 1 4 4 1 1-2"/><circle cx="14.5" cy="8.5" r="1.5"/>',
 play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
 phone:'<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 palette:'<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-.8 2-1.8 0-1.2-1-1.6-1-2.7 0-1 .9-1.5 2-1.5h2a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
 talk:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
 news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4"/>',
 camera:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8"/>',
 spark:'<path d="M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"/>',
 book:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h5z"/>',
 heart:'<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'
};
const THEMES = {
 scam:{c1:"#ef4444",c2:"#9f1239",i:"shield"}, pay:{c1:"#f59e0b",c2:"#c2410c",i:"pause"},
 python:{c1:"#3b82f6",c2:"#1e3a8a",i:"code"}, store:{c1:"#14b8a6",c2:"#0f5f74",i:"rocket"},
 revela:{c1:"#2f6bff",c2:"#0b1b4d",i:"play"}, call:{c1:"#22c55e",c2:"#065f46",i:"phone"},
 video:{c1:"#ec4899",c2:"#86198f",i:"film"}, colour:{c1:"#fb923c",c2:"#db2777",i:"palette"},
 talk:{c1:"#38bdf8",c2:"#b91c1c",i:"talk"}, news:{c1:"#06b6d4",c2:"#155e75",i:"news"},
 insta:{c1:"#f97316",c2:"#c026d3",i:"camera"}, lime:{c1:"#84cc16",c2:"#166534",i:"spark"},
 gold:{c1:"#eab308",c2:"#854d0e",i:"book"}, rose:{c1:"#fb7185",c2:"#9d174d",i:"heart"}
};

const $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp = n => Math.max(0, Math.min(100, Math.round(+n || 0)));
const thOf = x => THEMES[x.theme] || THEMES.lime;
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.spark}</svg>`;
const vars = t => `--c1:${t.c1};--c2:${t.c2}`;
const isDone = x => x.who === "done" || x.pct >= 100;
const whoOf = x => isDone(x) ? "done" : x.who;
const safeLink = u => typeof u === "string" && /^https:\/\/claude\.ai\/[A-Za-z0-9/_\-?=&.]*$/.test(u) ? u : "";

// Check and tidy a status file, so a bad edit can't break the app.
function clean(d) {
 if (!d || !Array.isArray(d.projects)) throw new Error("bad file");
 const projects = d.projects.filter(x => x && x.name).map((x, i) => ({
  id: String(x.id || "p" + i), name: String(x.name).slice(0, 80),
  stage: STAGES.includes(x.stage) ? x.stage : "Idea",
  pct: clamp(x.pct), who: WHO[x.who] ? x.who : "you",
  status: String(x.status || "").slice(0, 400), next: String(x.next || "").slice(0, 300),
  link: safeLink(x.link), theme: THEMES[x.theme] ? x.theme : "lime"
 }));
 const t = Date.parse(d.updated);
 return {updated: isNaN(t) ? null : new Date(t).toISOString(), note: String(d.note || "").slice(0, 200), projects};
}

let data = null, filter = "all", busy = false, uid = 0;

const wave = a => {let p = "M-100 50"; for (let x = -100; x <= 200; x += 5) p += " L" + x + " " + (50 + a * Math.sin(x / 50 * 2 * Math.PI)).toFixed(2); return p + " L200 200 L-100 200 Z"};
const W1 = wave(3.2), W2 = wave(2.4);
function liquid(p, t, label) {
 const id = "c" + (++uid);
 return `<svg class="liq" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}">
 <defs><clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath>
 <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.c1}"/><stop offset="1" stop-color="${t.c2}"/></linearGradient>
 <radialGradient id="${id}s" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <circle cx="50" cy="50" r="48.5" fill="none" stroke="${t.c1}" stroke-width="2.5" opacity=".9"/>
 <circle cx="50" cy="50" r="44" fill="#071712"/>
 <g clip-path="url(#${id})"><g class="lv" data-p="${p}" style="transform:translateY(50px)">
  <path class="w2" d="${W2}" fill="${t.c1}"/><path class="w1" d="${W1}" fill="url(#${id}g)"/>
  ${p > 4 ? `<circle class="bub" cx="36" cy="80" r="2" fill="#fff"/><circle class="bub" cx="62" cy="86" r="1.5" fill="#fff" style="animation-delay:1.6s"/><circle class="bub" cx="50" cy="92" r="1.2" fill="#fff" style="animation-delay:2.7s"/>` : ""}</g>
  <circle cx="50" cy="50" r="44" fill="url(#${id}s)"/></g>
 <text class="t" x="50" y="57" text-anchor="middle">${p}%</text></svg>`;
}
function fill() {
 requestAnimationFrame(() => requestAnimationFrame(() => {
  document.querySelectorAll(".lv").forEach(g => {g.style.transform = `translateY(${(44 - (+g.dataset.p) * 0.88).toFixed(1)}px)`});
  document.querySelectorAll("[data-w]").forEach(i => i.style.width = i.dataset.w + "%");
 }));
}

function render() {
 if (!data) return;
 const items = data.projects, n = items.length;
 const avg = n ? Math.round(items.reduce((a, x) => a + x.pct, 0) / n) : 0;
 $("bigLiq").innerHTML = liquid(avg, {c1:"#b9f25a", c2:"#0f8a6e"}, "Overall " + avg + "% done");
 $("sCount").textContent = n;
 $("sYou").textContent = items.filter(x => whoOf(x) === "you").length;
 $("sDone").textContent = items.filter(isDone).length;
 $("estNote").textContent = data.note || "Every % is an estimate.";
 $("glance").innerHTML = items.map(x => `<button class="gl" type="button" data-g="${esc(x.id)}" style="${vars(thOf(x))}" aria-label="${esc(x.name)}, ${x.pct}%">${icon(thOf(x).i)}${x.pct}%</button>`).join("");
 const max = Math.max(1, ...STAGES.map(s => items.filter(x => x.stage === s).length));
 $("pipe").innerHTML = STAGES.map(s => {const c = items.filter(x => x.stage === s).length; return `<div class="srow"><span>${s}</span><div class="sbar"><i style="width:0" data-w="${c / max * 100}"></i></div><em>${c}</em></div>`}).join("");
 const F = [["all","All"],["you","Waiting on you"],["claude","Claude is on it"],["hold","On hold"],["done","Done"]];
 $("chips").innerHTML = F.map(([k, l]) => {const c = k === "all" ? n : items.filter(x => whoOf(x) === k).length; return `<button class="chip" type="button" data-f="${k}" aria-pressed="${filter === k}">${l} · ${c}</button>`}).join("");
 const shown = items.filter(x => filter === "all" || whoOf(x) === filter);
 $("grid").innerHTML = shown.length ? shown.map(x => {
  const t = thOf(x), si = STAGES.indexOf(x.stage), w = whoOf(x);
  return `<article class="card" id="card-${esc(x.id)}" style="${vars(t)}"><div class="band"><div>${liquid(x.pct, t, x.name + " " + x.pct + "% done")}</div><div><div class="badge">${icon(t.i)}</div><h3>${esc(x.name)}</h3><div class="pills"><span class="pill ${w === "you" ? "you" : w === "hold" ? "hold" : w === "claude" ? "cl" : "dn"}">${esc(WHO[w])}</span></div></div></div>
  <div class="body"><div class="steps" aria-label="Stage: ${esc(x.stage)}">${STAGES.map((s, i) => `<span class="${i <= si ? "on" : ""} ${i === si ? "cur" : ""}">${s}</span>`).join("")}</div>
  <p>${esc(x.status)}</p><div class="nx"><b>Next step</b>${esc(x.next)}</div></div>
  ${x.link ? `<div class="foot"><a href="${esc(x.link)}" data-link="${esc(x.link)}">Open page</a></div>` : ""}</article>`;
 }).join("") : `<p class="note">Nothing here.</p>`;
 $("chart").innerHTML = [...items].sort((a, b) => b.pct - a.pct).map(x => {const t = thOf(x); return `<div class="crow" style="${vars(t)}"><span class="cic">${icon(t.i)}</span><span class="cn">${esc(x.name)}${whoOf(x) === "you" ? '<span class="dot" title="Waiting on you"></span>' : ""}</span><div class="ctrack"><i style="width:0" data-w="${x.pct}"></i></div><b>${x.pct}%</b></div>`}).join("");
 fill();
}

const fmt = iso => {
 if (!iso) return "unknown";
 const d = new Date(iso), now = new Date();
 const time = d.toLocaleTimeString("en-US", {hour:"numeric", minute:"2-digit"});
 if (d.toDateString() === now.toDateString()) return "today, " + time;
 const y = new Date(now); y.setDate(now.getDate() - 1);
 if (d.toDateString() === y.toDateString()) return "yesterday, " + time;
 return d.toLocaleDateString("en-US", {month:"short", day:"numeric"}) + ", " + time;
};
function setSync(online) {
 const s = $("sync");
 s.classList.toggle("off", !online);
 $("syncTxt").textContent = (data && data.updated ? "Updated " + fmt(data.updated) : "Not updated yet") + (online ? "" : " · offline, showing the saved copy");
}

function readCache() {try {return clean(JSON.parse(localStorage.getItem(CACHE_KEY)))} catch (e) {return null}}
async function readBundled() {try {const r = await fetch("status.json", {cache:"no-store"}); return clean(await r.json())} catch (e) {return null}}

async function refresh(manual) {
 if (busy) return; busy = true;
 $("refBtn").classList.add("spin");
 if (manual) $("syncTxt").textContent = "Checking for the latest…";
 let ok = false;
 try {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
  const r = await fetch(LIVE_URL + "?t=" + Date.now(), {cache:"no-store", signal: ctl.signal});
  clearTimeout(tm);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const d = clean(await r.json());
  // Keep the newer copy if the live file is somehow older than what we have.
  if (!data || !data.updated || !d.updated || d.updated >= data.updated) {
   data = d;
   try {localStorage.setItem(CACHE_KEY, JSON.stringify(d))} catch (e) {}
   render();
  }
  try {localStorage.setItem(CHECK_KEY, String(Date.now()))} catch (e) {}
  ok = true;
 } catch (e) { ok = false }
 setSync(ok);
 $("refBtn").classList.remove("spin");
 busy = false;
}

// Taps
$("chips").addEventListener("click", e => {const b = e.target.closest("[data-f]"); if (b) {filter = b.dataset.f; render()}});
$("glance").addEventListener("click", e => {
 const b = e.target.closest("[data-g]"); if (!b) return;
 if (filter !== "all") {filter = "all"; render()}
 const c = $("card-" + b.dataset.g);
 c && c.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block:"center"});
});
$("grid").addEventListener("click", e => {
 const a = e.target.closest("[data-link]"); if (!a) return;
 const u = safeLink(a.dataset.link); e.preventDefault(); if (!u) return;
 // In the Android app this opens the phone's browser; in a normal browser it opens a new tab.
 if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) location.href = u;
 else window.open(u, "_blank", "noopener");
});
$("refBtn").addEventListener("click", () => refresh(true));

// Pull down from the top to refresh
let startY = null, pulled = 0;
const ptr = $("ptr");
addEventListener("touchstart", e => {startY = scrollY <= 0 ? e.touches[0].clientY : null; pulled = 0}, {passive:true});
addEventListener("touchmove", e => {
 if (startY === null) return;
 pulled = Math.max(0, e.touches[0].clientY - startY);
 const y = Math.min(pulled, 90) - 70;
 ptr.style.transform = `translate(-50%,${y}px)`;
 ptr.textContent = pulled > 80 ? "Let go to refresh" : "Pull to refresh";
}, {passive:true});
addEventListener("touchend", () => {
 if (startY !== null && pulled > 80) {ptr.textContent = "Refreshing…"; refresh(true).then(() => {ptr.style.transform = "translate(-50%,-70px)"})}
 else ptr.style.transform = "translate(-50%,-70px)";
 startY = null; pulled = 0;
});

// Check again when the app comes back to the front
document.addEventListener("visibilitychange", () => {
 if (document.visibilityState !== "visible") return;
 const last = +localStorage.getItem(CHECK_KEY) || 0;
 if (Date.now() - last > 60000) {refresh(false); checkUpdate()}
});

// Status bar colour on Android
try {const SB = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar; if (SB) {SB.setBackgroundColor({color:"#062a24"}).catch(() => {}); SB.setStyle({style:"DARK"}).catch(() => {})}} catch (e) {}


// In-app update: compare this build with the newest release on GitHub; if newer, offer Update.
const RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const APK_PREFIX = `https://github.com/${REPO}/releases/download/`;
let myBuild = 0, newApk = "", updBusy = false;
const Updater = (() => {try {return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor.registerPlugin("ApkUpdater") : null} catch (e) {return null}})();
async function checkUpdate() {
 if (!Updater || updBusy) return;
 try {
  if (!myBuild) {const b = await (await fetch("build.json", {cache:"no-store"})).json(); myBuild = +b.build || 0}
  const r = await fetch(RELEASE_API, {cache:"no-store", headers:{Accept:"application/vnd.github+json"}});
  if (!r.ok) return;
  const rel = await r.json(), n = +String(rel.tag_name || "").replace(/^build-/, "");
  const a = (rel.assets || []).find(x => x.name === "Zyovex-Dashboard.apk");
  if (!n || !a || !String(a.browser_download_url).startsWith(APK_PREFIX) || n <= myBuild) return;
  newApk = a.browser_download_url;
  $("updTxt").firstChild.textContent = `Version ${n} is ready (you have ${myBuild}).`;
  $("updSub").textContent = "Tap Update to install it.";
  $("upd").classList.add("on");
 } catch (e) {}
}
$("updBtn").addEventListener("click", async () => {
 if (!Updater || !newApk || updBusy) return;
 updBusy = true; $("updBtn").disabled = true;
 try {
  const ok = (await Updater.canInstall()).allowed;
  if (!ok) {
   $("updSub").textContent = "Turn on \"Allow from this source\" for Zyovex Dashboard, come back, then tap Update again.";
   await Updater.openInstallSettings();
  } else {
   $("updSub").textContent = "Downloading…";
   const h = await Updater.addListener("progress", e => {$("updSub").textContent = `Downloading… ${e.percent}%`});
   await Updater.downloadAndInstall({url: newApk});
   h.remove();
   $("updSub").textContent = "Tap Install on the screen Android shows.";
  }
 } catch (e) {$("updSub").textContent = "The download didn't finish. Check your internet and tap Update again."}
 updBusy = false; $("updBtn").disabled = false;
});

// Start: saved copy first (instant, works offline), then the live file.
(async () => {
 const cached = readCache(), bundled = await readBundled();
 data = cached && (!bundled || !bundled.updated || (cached.updated && cached.updated >= bundled.updated)) ? cached : (bundled || cached);
 if (data) {render(); setSync(false); $("syncTxt").textContent = "Updated " + fmt(data.updated) + " · checking…"}
 await refresh(false);
 checkUpdate();
 if (!data) $("syncTxt").textContent = "Couldn't load the status. Check your internet and tap Refresh.";
})();
})();
