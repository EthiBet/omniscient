// Runs the AI on the student's own device. No API key needed.
const MODEL = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";
const $ = x => document.getElementById(x);
let engine, history = [];

function say(text, who = "bot") {
  const d = document.createElement("div");
  d.className = "msg " + who; d.textContent = text;
  $("tlog").append(d); $("tlog").scrollTop = $("tlog").scrollHeight;
  return d;
}
say("Load the tutor, then ask me about the question you're on.");
$("tfab").onclick = () => { $("tpanel").hidden = !$("tpanel").hidden; };
$("tclose").onclick = () => { $("tpanel").hidden = true; };

$("tload").onclick = async () => {
  if (!navigator.gpu) return say("This browser or device can't run the tutor. Try a recent version of Chrome on a computer. Questions and hints still work.");
  $("tload").disabled = true;
  try {
    const { CreateMLCEngine } = await import("https://esm.run/@mlc-ai/web-llm@0.2.79");
    engine = await CreateMLCEngine(MODEL, { initProgressCallback: p => $("tstatus").textContent = Math.round(p.progress * 100) + "% loaded" });
    $("tstatus").textContent = "Ready";
    document.querySelector(".live").classList.add("on");
    $("tchips").hidden = true;
    $("tform").querySelectorAll("input,button").forEach(e => e.disabled = false);
  } catch (err) {
    console.error(err);
    $("tload").disabled = false;
    say("The tutor didn't load. Check your connection and try again, or use a newer device.");
  }
};

// Before the answer is revealed, block any reply that contains a number.
function givesNumbers(text) {
  const t = text.replace(/H2O|CO2/g, "");
  return /[0-9=½]|\b(zero|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|half)\b/i.test(t);
}

$("tform").onsubmit = async e => {
  e.preventDefault();
  const text = $("tin").value.trim();
  if (!text) return;
  $("tin").value = ""; say(text, "me");
  const q = window.currentQuestion;
  if (!q) return say("Open a question first, then I can help with it.");
  const system = "You are a patient tutor for high school students. Only help with trigonometry, chemistry and study skills. Give one short step or guiding question at a time. If unsure, say so." +
    ` Subject: ${q.subject}. Question: ${q.q}` +
    (q.revealed ? ` The student has seen the answer. Explain this solution: ${q.why}` : " Give a hint in words only. Never state numbers, calculations or the answer.");
  history.push({ role: "user", content: text });
  const bubble = say("Thinking…"), button = $("tform").querySelector("button");
  button.disabled = true;
  try {
    const stream = await engine.chat.completions.create({ messages: [{ role: "system", content: system }, ...history.slice(-6)], stream: true, max_tokens: 300, temperature: 0.3 });
    let reply = "";
    for await (const chunk of stream) { reply += chunk.choices[0]?.delta.content || ""; if (q.revealed) bubble.textContent = reply; }
    if (!q.revealed) {
      if (givesNumbers(reply)) reply = "Here is a hint: " + q.hints[0];
      bubble.textContent = reply;
    }
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    console.error(err); history.pop();
    bubble.textContent = "Something went wrong. Please send that again.";
  }
  button.disabled = false;
};
addEventListener("newquestion", () => { history = []; });
