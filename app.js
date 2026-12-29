import { subjects } from "./questions.js";
const app = document.getElementById("app"), nav = document.getElementById("nav");
let index = 0;
document.getElementById("navbtn").onclick = () => nav.classList.toggle("open");

function home() {
  app.innerHTML = `<section class="hero"><div><h1>Omniscient</h1>
    <p class="lead">Practice trig and chemistry, with a tutor that helps you work it out.</p>
    <div class="cta"><a class="btn p" href="#trig">Start practicing</a></div></div>
    <div class="emblem"><img src="logo-512.webp" alt="Omniscient compass logo"></div></section>
    <div class="subjects">${Object.entries(subjects).map(([id, s]) => `<a class="subject" data-s="${id}" href="#${id}">
    <h2>${s.name}</h2><p>${s.text}</p><div class="meta"><span class="go">Practice</span></div></a>`).join("")}</div>`;
}

function parse(text) {
  const m = text.trim().match(/^(-?[\d.]+)\s*(?:\/\s*([\d.]+))?$/);
  return m ? Number(m[1]) / Number(m[2] || 1) : NaN;
}

function quiz(id) {
  const s = subjects[id], item = s.questions[index];
  let shown = 0;
  const current = window.currentQuestion = { subject: s.name, ...item, revealed: false };
  dispatchEvent(new Event("newquestion"));
  app.innerHTML = `<div class="card qcard"><p class="mut">${s.name}, question ${index + 1} of ${s.questions.length}</p>
    <p class="qtext">${item.q}</p><label for="ans">Your answer (number or fraction)</label>
    <input type="text" id="ans" autocomplete="off"><div id="hints"></div><div id="fb" aria-live="polite"></div>
    <div class="actions"><button class="p" id="check">Check answer</button><button id="hint">Show hint</button><button id="reveal" hidden>Show answer</button><button class="sp" id="next">Next question</button></div></div>`;
  const $ = x => document.getElementById(x);
  $("check").onclick = () => {
    const v = parse($("ans").value);
    if (Number.isNaN(v)) { $("fb").innerHTML = `<div class="fb">Enter a number, such as 0.5 or 1/2.</div>`; return; }
    const ok = Math.abs(v - item.a) <= Math.abs(item.a) * 0.005;
    $("fb").innerHTML = ok ? `<div class="fb fgood">Correct.</div>` : `<div class="fb fbad"><p>Not yet. Try a hint, ask the tutor, or look at the answer.</p></div>`;
    if (ok) current.revealed = true;
    $("reveal").hidden = ok;
  };
  $("reveal").onclick = () => {
    current.revealed = true; $("reveal").hidden = true;
    $("fb").innerHTML = `<div class="fb"><p>Answer: ${item.a}</p><p>${item.why}</p></div>`;
  };
  $("ans").onkeydown = e => { if (e.key === "Enter") $("check").click(); };
  $("hint").onclick = () => {
    if (shown < item.hints.length) $("hints").insertAdjacentHTML("beforeend", `<div class="hint">${item.hints[shown++]}</div>`);
  };
  $("next").onclick = () => { index = (index + 1) % s.questions.length; quiz(id); };
}

function route() {
  const id = location.hash.slice(1);
  nav.classList.remove("open");
  index = 0; window.currentQuestion = null;
  document.body.dataset.s = subjects[id] ? id : "";
  nav.querySelectorAll("a").forEach(a => a.classList.toggle("on", a.hash === "#" + (id || "home")));
  subjects[id] ? quiz(id) : home();
}
addEventListener("hashchange", route);
route();
