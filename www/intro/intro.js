// Zyovex app intro template. Same for every Zyovex app: change only ZX_INTRO below.
// Plays at app start, animated in the page (no video), with sound on, and no Skip button.
// logo: null until the Zyovex logo is chosen; then set it to an image path such as "intro/logo.svg".
window.ZX_INTRO = window.ZX_INTRO || {
  title: "Zyovex Dashboard",
  logo: null,
  colors: { bg: "#062a24", a: "#b9f25a", b: "#0f8a6e", text: "#ffffff" },
  ms: 2600,
  sound: true
};
(function () {
  "use strict";
  const C = window.ZX_INTRO;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = `
  #zxIntro{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:${C.colors.bg};overflow:hidden;transition:opacity .45s ease}
  #zxIntro.zx-out{opacity:0;pointer-events:none}
  #zxIntro .zx-stage{position:relative;width:min(62vw,300px);aspect-ratio:1;display:grid;place-items:center}
  #zxIntro .zx-ring{position:absolute;inset:0;border-radius:50%;border:3px solid ${C.colors.a};opacity:0;transform:scale(.2) rotate(-90deg);animation:zxRing 1.1s cubic-bezier(.2,.8,.2,1) forwards}
  #zxIntro .zx-ring:nth-child(2){inset:14%;border-color:${C.colors.b};border-width:5px;animation-delay:.15s}
  #zxIntro .zx-ring:nth-child(3){inset:28%;border-style:dashed;animation-delay:.3s}
  #zxIntro .zx-core{position:absolute;inset:38%;border-radius:50%;background:radial-gradient(circle at 35% 30%,${C.colors.a},${C.colors.b});transform:scale(0);animation:zxPop .55s .55s cubic-bezier(.3,1.6,.5,1) forwards;box-shadow:0 0 60px ${C.colors.a}66}
  #zxIntro .zx-logo{position:absolute;inset:22%;width:56%;height:56%;object-fit:contain;opacity:0;transform:scale(.6);animation:zxLogo .6s .7s ease-out forwards}
  #zxIntro .zx-sweep{position:absolute;inset:-10%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 75%,${C.colors.a}55 90%,transparent);animation:zxSpin 1.4s .2s linear;opacity:0}
  #zxIntro .zx-title{position:absolute;left:0;right:0;bottom:22%;text-align:center;color:${C.colors.text};font:700 clamp(22px,6vw,34px)/1.2 Inter,system-ui,sans-serif;letter-spacing:.02em;opacity:0;transform:translateY(14px);animation:zxUp .6s 1.05s ease-out forwards}
  @keyframes zxRing{60%{opacity:1}100%{opacity:1;transform:scale(1) rotate(0)}}
  @keyframes zxPop{to{transform:scale(1)}}
  @keyframes zxLogo{to{opacity:1;transform:scale(1)}}
  @keyframes zxSpin{0%{opacity:1;transform:rotate(0)}100%{opacity:0;transform:rotate(360deg)}}
  @keyframes zxUp{to{opacity:1;transform:none}}
  @media (prefers-reduced-motion: reduce){#zxIntro *{animation-duration:.01s!important;animation-delay:0s!important}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement("div"); box.id = "zxIntro"; box.setAttribute("aria-hidden", "true");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  box.innerHTML = `<div class="zx-stage"><span class="zx-sweep"></span><span class="zx-ring"></span><span class="zx-ring"></span><span class="zx-ring"></span>${C.logo ? `<img class="zx-logo" alt="" src="${esc(C.logo)}">` : `<span class="zx-core"></span>`}</div><div class="zx-title">${esc(C.title)}</div>`;
  (document.body || document.documentElement).appendChild(box);

  // Sound: a soft rising swell and a two-note chime, made in the app (no sound file needed).
  function play() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !C.sound) return;
      const ac = new AC(), t = ac.currentTime + 0.05, out = ac.createGain();
      out.gain.value = 0.5; out.connect(ac.destination);
      const sw = ac.createOscillator(), sg = ac.createGain(), lp = ac.createBiquadFilter();
      sw.type = "sawtooth"; sw.frequency.setValueAtTime(110, t); sw.frequency.exponentialRampToValueAtTime(440, t + 0.9);
      lp.type = "lowpass"; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(2400, t + 0.9);
      sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.18, t + 0.6); sg.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      sw.connect(lp); lp.connect(sg); sg.connect(out); sw.start(t); sw.stop(t + 1.2);
      [[659.25, 0.62], [987.77, 0.82]].forEach(([f, d]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.35, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.2);
        o.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + 1.3);
      });
      setTimeout(() => ac.close().catch(() => {}), 2600);
    } catch (e) {}
  }
  play();
  setTimeout(() => { box.classList.add("zx-out"); setTimeout(() => box.remove(), 500); }, reduce ? 700 : C.ms);
})();
