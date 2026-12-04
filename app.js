const wordBank = [
  "about", "above", "accept", "account", "achieve", "across", "action", "active", "actual", "adapt",
  "address", "adjust", "advance", "advice", "after", "again", "against", "ahead", "allow", "almost",
  "alone", "along", "already", "always", "amount", "analyze", "answer", "appear", "apply", "approach",
  "area", "around", "arrange", "arrive", "article", "artist", "aspect", "assign", "assist", "assume",
  "attempt", "attend", "author", "average", "avoid", "balance", "basic", "become", "before", "begin",
  "behind", "believe", "benefit", "between", "beyond", "board", "border", "branch", "bright", "bring",
  "broad", "budget", "build", "button", "camera", "cancel", "capture", "career", "careful", "carry",
  "center", "central", "century", "certain", "chance", "change", "channel", "chapter", "charge", "chart",
  "check", "choice", "choose", "circle", "clean", "clear", "client", "close", "cloud", "collect",
  "column", "combine", "comfort", "command", "common", "compare", "complete", "complex", "concept", "confirm",
  "connect", "consider", "contact", "contain", "content", "context", "control", "convert", "correct", "create",
  "credit", "current", "custom", "daily", "damage", "data", "decide", "default", "define", "degree",
  "deliver", "demand", "depend", "deploy", "design", "detail", "detect", "develop", "device", "digital",
  "direct", "discuss", "display", "distance", "divide", "document", "domain", "double", "driver", "dynamic",
  "early", "earth", "easily", "editor", "effect", "effort", "either", "element", "enable", "energy",
  "engine", "enhance", "enough", "ensure", "enter", "entire", "equal", "error", "escape", "event",
  "every", "exact", "example", "execute", "expand", "expect", "expert", "explain", "explore", "export",
  "express", "extend", "extra", "factor", "feature", "field", "figure", "filter", "final", "finish",
  "focus", "follow", "force", "format", "forward", "frame", "fresh", "friend", "front", "function",
  "future", "general", "global", "grade", "graph", "ground", "group", "growth", "guide", "habit",
  "handle", "happen", "health", "heavy", "helper", "higher", "history", "honest", "human", "ideal",
  "image", "impact", "improve", "include", "index", "input", "inside", "instant", "instead", "issue",
  "keyboard", "knowledge", "label", "large", "later", "launch", "layer", "leader", "learn", "level",
  "library", "light", "limit", "listen", "local", "logic", "machine", "manage", "manner", "market",
  "master", "matter", "measure", "medium", "member", "memory", "mental", "message", "method", "middle",
  "minute", "mistake", "mobile", "modern", "module", "moment", "monitor", "motion", "native", "nature",
  "nearby", "network", "normal", "notice", "number", "object", "observe", "obtain", "office", "online",
  "option", "order", "origin", "output", "overall", "package", "panel", "paper", "parent", "pattern",
  "people", "percent", "perfect", "perform", "period", "person", "phrase", "picture", "place", "planet",
  "player", "please", "point", "policy", "portal", "power", "practice", "prefer", "prepare", "present",
  "press", "prevent", "primary", "print", "private", "problem", "process", "produce", "product", "profile",
  "program", "project", "promote", "protect", "provide", "public", "purpose", "quality", "quick", "quiet",
  "random", "range", "rapid", "rather", "reach", "reader", "ready", "reason", "receive", "recent",
  "record", "reduce", "reflect", "region", "regular", "release", "remain", "remote", "remove", "render",
  "repair", "repeat", "replace", "report", "request", "require", "research", "resolve", "result", "return",
  "review", "rhythm", "right", "route", "runner", "safety", "sample", "scale", "scheme", "school",
  "science", "screen", "script", "search", "season", "second", "section", "secure", "select", "sense",
  "series", "server", "session", "settle", "shadow", "shape", "share", "shield", "shift", "signal",
  "silent", "silver", "simple", "single", "skill", "smart", "smooth", "social", "software", "solid",
  "solution", "source", "space", "speaker", "special", "speed", "spread", "spring", "square", "stable",
  "stage", "standard", "start", "state", "static", "status", "steady", "storage", "stream", "street",
  "strength", "stretch", "string", "strong", "student", "studio", "study", "style", "subject", "submit",
  "success", "suggest", "summary", "summer", "support", "surface", "switch", "symbol", "syntax", "system",
  "table", "target", "teacher", "theory", "thread", "through", "ticket", "timing", "title", "today",
  "together", "topic", "total", "track", "traffic", "train", "travel", "trend", "trigger", "trust",
  "typing", "unique", "unit", "unless", "update", "upload", "useful", "user", "utility", "valid",
  "value", "vector", "verify", "version", "video", "view", "virtual", "vision", "visual", "voice",
  "volume", "weather", "website", "weekly", "weight", "window", "winner", "winter", "within", "without",
  "worker", "world", "writer", "yellow", "young"
];

const codeTemplates = [
  "const total = items.reduce((sum, item) => sum + item.price, 0);",
  "function fetchUser(id) { return api.get(`/users/${id}`).then(res => res.data); }",
  "if (score >= 90 && errors === 0) { status = 'perfect'; }",
  "const activeUsers = users.filter(u => u.active).map(u => u.name);",
  "export async function loadData(url) { const res = await fetch(url); return res.json(); }",
  "const sorted = Object.entries(errorMap).sort((a, b) => b[1] - a[1]);"
];

const STORAGE_KEY = "typesense_history_v1";

const typingArena = document.getElementById("typingArena");
const modeSelect = document.getElementById("modeSelect");
const newPassageBtn = document.getElementById("newPassageBtn");
const liveWpmEl = document.getElementById("liveWpm");
const liveAccEl = document.getElementById("liveAcc");
const liveStreakEl = document.getElementById("liveStreak");
const summarySection = document.getElementById("summarySection");
const finalWpmEl = document.getElementById("finalWpm");
const finalAccEl = document.getElementById("finalAcc");
const finalStreakEl = document.getElementById("finalStreak");
const sessionErrorBadges = document.getElementById("sessionErrorBadges");
const allTimeErrorBadges = document.getElementById("allTimeErrorBadges");
const coachTipEl = document.getElementById("coachTip");
const historyTableBody = document.getElementById("historyTableBody");
const attemptCountEl = document.getElementById("attemptCount");
const drillWeakBtn = document.getElementById("drillWeakBtn");
const nextTestBtn = document.getElementById("nextTestBtn");
const clearDataBtn = document.getElementById("clearDataBtn");

let currentPassage = "";
let currentIndex = 0;
let startTime = null;
let timerInterval = null;
let totalKeystrokes = 0;
let correctKeystrokes = 0;
let currentStreak = 0;
let longestStreak = 0;
let sessionErrors = {};
let isCompleted = false;
let chartInstance = null;

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function loadHistory() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);
  return [];
}

function saveAttempt(entry) {
  const history = loadHistory();
  history.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function getCumulativeErrors() {
  const history = loadHistory();
  const combined = {};
  history.forEach(item => {
    Object.entries(item.errors || {}).forEach(([ch, count]) => {
      combined[ch] = (combined[ch] || 0) + count;
    });
  });
  return combined;
}

function generatePassage(mode) {
  if (mode === "1") {
    return `${randomItem(codeTemplates)} ${randomItem(codeTemplates)}`;
  }

  if (mode === "2") {
    const items = [];
    for (let i = 0; i < 30; i++) {
      if (i % 3 === 0) {
        const num = Math.floor(Math.random() * 900) + 100;
        const sym = randomItem(["#", "$", "%", "@", "&", "!"]);
        items.push(`${sym}${num}`);
      } else {
        items.push(randomItem(wordBank));
      }
    }
    return items.join(" ");
  }

  let pool = wordBank;
  if (mode === "weak") {
    const cumulative = getCumulativeErrors();
    const topLetters = Object.entries(cumulative)
      .sort((a, b) => b[1] - a[1])
      .map(([ch]) => ch.toLowerCase())
      .filter(ch => /[a-z]/.test(ch))
      .slice(0, 3);

    if (topLetters.length > 0) {
      const targeted = wordBank.filter(w => topLetters.some(l => w.includes(l)));
      if (targeted.length > 5) pool = targeted;
    }
  }

  const chosen = [];
  let prev = "";
  for (let i = 0; i < 35; i++) {
    let word = randomItem(pool);
    while (word === prev && pool.length > 1) {
      word = randomItem(pool);
    }
    chosen.push(word);
    prev = word;
  }
  return chosen.join(" ");
}

function formatKeyLabel(ch) {
  return ch === " " ? "Space" : ch;
}

function renderErrorBadges(container, errorObj, emptyMessage) {
  container.innerHTML = "";
  const sorted = Object.entries(errorObj).sort((a, b) => b[1] - a[1]).slice(0, 6);

  if (sorted.length === 0) {
    container.innerHTML = `<span class="text-xs text-emerald-400 font-medium">${emptyMessage}</span>`;
    return;
  }

  sorted.forEach(([ch, count]) => {
    const badge = document.createElement("span");
    badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 font-mono text-xs font-semibold";
    badge.innerHTML = `<span>'${formatKeyLabel(ch)}'</span><span class="bg-rose-500/30 text-rose-100 px-1.5 py-0.2 rounded text-[11px]">${count}×</span>`;
    container.appendChild(badge);
  });
}

function initSession() {
  clearInterval(timerInterval);
  currentPassage = generatePassage(modeSelect.value);

  currentIndex = 0;
  startTime = null;
  totalKeystrokes = 0;
  correctKeystrokes = 0;
  currentStreak = 0;
  longestStreak = 0;
  sessionErrors = {};
  isCompleted = false;

  liveWpmEl.textContent = "0";
  liveAccEl.textContent = "100";
  liveStreakEl.textContent = "0";
  summarySection.classList.add("hidden");

  typingArena.innerHTML = "";
  currentPassage.split("").forEach((char, idx) => {
    const span = document.createElement("span");
    span.textContent = char;
    span.className = idx === 0 ? "char active" : "char";
    typingArena.appendChild(span);
  });

  typingArena.focus();
}

function updateLiveStats() {
  if (!startTime) return;
  const elapsedMinutes = (Date.now() - startTime) / 60000;
  const wpm = elapsedMinutes > 0.005 ? Math.round((correctKeystrokes / 5) / elapsedMinutes) : 0;
  const acc = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;

  liveWpmEl.textContent = wpm;
  liveAccEl.textContent = acc;
  liveStreakEl.textContent = currentStreak;
}

function completeSession() {
  isCompleted = true;
  clearInterval(timerInterval);

  const elapsedMinutes = Math.max((Date.now() - startTime) / 60000, 0.01);
  const wpm = Math.round((correctKeystrokes / 5) / elapsedMinutes);
  const accuracy = Number(((correctKeystrokes / totalKeystrokes) * 100).toFixed(1));

  finalWpmEl.textContent = `${wpm} WPM`;
  finalAccEl.textContent = `${accuracy}%`;
  finalStreakEl.textContent = `${longestStreak} chars`;

  renderErrorBadges(sessionErrorBadges, sessionErrors, "Zero mistakes — flawless stretch!");
  summarySection.classList.remove("hidden");

  const modeLabels = { "0": "General", "1": "Code", "2": "Symbols", "weak": "Weak Drill" };
  const dateStr = new Date().toLocaleDateString([], { month: "short", day: "numeric" });

  saveAttempt({
    date: dateStr,
    mode: modeLabels[modeSelect.value] || "General",
    wpm,
    accuracy,
    longestStreak,
    errors: sessionErrors
  });

  refreshDashboard();
}

function refreshDashboard() {
  const history = loadHistory();
  attemptCountEl.textContent = `${history.length} attempt${history.length === 1 ? "" : "s"} saved`;

  const cumulative = getCumulativeErrors();
  renderErrorBadges(allTimeErrorBadges, cumulative, "No errors recorded yet!");

  const topWeak = Object.entries(cumulative).sort((a, b) => b[1] - a[1]);
  if (topWeak.length > 0) {
    const keysList = topWeak.slice(0, 3).map(([ch]) => `'${formatKeyLabel(ch)}'`).join(", ");
    coachTipEl.innerHTML = `Coach Insight: Your most frequently missed keys are <strong class="text-amber-400">${keysList}</strong>. Switch to <strong class="text-slate-200">Smart Weak-Keys Drill</strong> to build targeted muscle memory.`;
  } else {
    coachTipEl.textContent = "Complete a passage to receive personalized key accuracy diagnostics.";
  }

  historyTableBody.innerHTML = "";
  [...history].reverse().forEach(item => {
    const topKeys = Object.entries(item.errors || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([ch, cnt]) => `<span class="font-mono text-xs bg-rose-500/10 text-rose-300 px-1.5 py-0.5 rounded mr-1">'${formatKeyLabel(ch)}'(${cnt})</span>`)
      .join("") || `<span class="text-xs text-emerald-400">Clean run</span>`;

    const tr = document.createElement("tr");
    tr.className = "hover:bg-slatebg/40 transition";
    tr.innerHTML = `
      <td class="px-6 py-3.5 font-medium text-slate-200">${item.date} <span class="text-xs text-slate-400 ml-1">(${item.mode})</span></td>
      <td class="px-6 py-3.5 font-mono font-semibold text-sky-400">${item.wpm} WPM</td>
      <td class="px-6 py-3.5 font-mono text-emerald-400">${item.accuracy}%</td>
      <td class="px-6 py-3.5 font-mono text-amber-400">${item.longestStreak} chars</td>
      <td class="px-6 py-3.5">${topKeys}</td>
    `;
    historyTableBody.appendChild(tr);
  });

  renderChart(history);
}

function renderChart(history) {
  const ctx = document.getElementById("progressChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  const recent = history.slice(-12);
  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: recent.map((h, i) => `${h.date} #${i + 1}`),
      datasets: [
        {
          label: "Speed (WPM)",
          data: recent.map(h => h.wpm),
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.12)",
          tension: 0.35,
          fill: true,
          yAxisID: "y"
        },
        {
          label: "Accuracy (%)",
          data: recent.map(h => h.accuracy),
          borderColor: "#34d399",
          borderDash: [4, 4],
          tension: 0.35,
          fill: false,
          yAxisID: "y1"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: "#cbd5e1", font: { size: 11 } } }
      },
      scales: {
        x: { ticks: { color: "#64748b", font: { size: 10 } }, grid: { color: "#1e293b" } },
        y: { type: "linear", position: "left", ticks: { color: "#38bdf8" }, grid: { color: "#1e293b" }, beginAtZero: true },
        y1: { type: "linear", position: "right", min: 50, max: 100, ticks: { color: "#34d399" }, grid: { drawOnChartArea: false } }
      }
    }
  });
}

document.addEventListener("keydown", e => {
  if (document.activeElement === modeSelect) return;

  if (e.key === "Tab") {
    e.preventDefault();
    initSession();
    return;
  }

  if (isCompleted) return;
  if (e.key === " ") e.preventDefault();

  const ignoredKeys = ["Shift", "Control", "Alt", "CapsLock", "Meta", "Escape", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (ignoredKeys.includes(e.key)) return;

  const spans = typingArena.querySelectorAll(".char");

  if (e.key === "Backspace") {
    if (currentIndex > 0) {
      spans[currentIndex].classList.remove("active");
      currentIndex--;
      spans[currentIndex].classList.remove("correct", "incorrect");
      spans[currentIndex].classList.add("active");
    }
    return;
  }

  if (e.key.length !== 1) return;

  if (!startTime) {
    startTime = Date.now();
    timerInterval = setInterval(updateLiveStats, 300);
  }

  const expectedChar = currentPassage[currentIndex];
  totalKeystrokes++;

  if (e.key === expectedChar) {
    spans[currentIndex].classList.add("correct");
    correctKeystrokes++;
    currentStreak++;
    if (currentStreak > longestStreak) longestStreak = currentStreak;
  } else {
    spans[currentIndex].classList.add("incorrect");
    currentStreak = 0;
    sessionErrors[expectedChar] = (sessionErrors[expectedChar] || 0) + 1;
  }

  spans[currentIndex].classList.remove("active");
  currentIndex++;
  updateLiveStats();

  if (currentIndex >= currentPassage.length) {
    completeSession();
  } else {
    spans[currentIndex].classList.add("active");
  }
});

newPassageBtn.addEventListener("click", initSession);
nextTestBtn.addEventListener("click", initSession);
modeSelect.addEventListener("change", initSession);
drillWeakBtn.addEventListener("click", () => {
  modeSelect.value = "weak";
  initSession();
});
clearDataBtn.addEventListener("click", () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  refreshDashboard();
});

initSession();
refreshDashboard();
