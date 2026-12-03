const passageSets = {
  0: [
    "Consistent daily practice builds strong muscle memory and helps every student type faster with fewer mistakes.",
    "Measuring accuracy alongside raw speed reveals which specific letters slow down your natural typing rhythm.",
    "Focused learners review their error patterns after every session to turn weak keys into reliable strengths."
  ],
  1: [
    "const total = items.reduce((sum, item) => sum + item.price, 0);",
    "function fetchUser(id) { return api.get(`/users/${id}`).then(res => res.data); }",
    "export default async function handler(req, res) { if (req.method === 'POST') return res.status(200).json({ ok: true }); }"
  ],
  2: [
    "Order #4082 shipped on 12/03/2026 at 09:45 AM with 98.5% inventory verification.",
    "Invoice #7719 totals $1,249.50 (including 18% GST) — due within 15 business days!",
    "Server port 8080 handled 14,320 requests/sec with 0.02% latency spikes."
  ]
};

const practiceVocabulary = [
  "practice", "student", "memory", "faster", "mistake", "keyboard", "accuracy",
  "project", "function", "variable", "software", "develop", "quality", "measure",
  "improve", "progress", "pattern", "rhythm", "focused", "analyze", "summary",
  "example", "through", "between", "problem", "system", "control", "network",
  "feature", "display", "storage", "metrics", "stretch", "correct", "session"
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

function loadHistory() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);

  const seed = [
    { date: "Session 1", mode: "General", wpm: 38, accuracy: 91.5, longestStreak: 24, errors: { e: 3, r: 2, t: 2 } },
    { date: "Session 2", mode: "General", wpm: 44, accuracy: 94.0, longestStreak: 36, errors: { e: 2, n: 2, s: 1 } },
    { date: "Session 3", mode: "Code", wpm: 49, accuracy: 95.8, longestStreak: 48, errors: { r: 2, i: 1 } }
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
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

function buildWeakKeyPassage() {
  const cumulative = getCumulativeErrors();
  const topLetters = Object.entries(cumulative)
    .sort((a, b) => b[1] - a[1])
    .map(([ch]) => ch.toLowerCase())
    .filter(ch => /[a-z]/.test(ch))
    .slice(0, 3);

  if (topLetters.length === 0) {
    return passageSets[0][0];
  }

  const targetedWords = practiceVocabulary.filter(w =>
    topLetters.some(letter => w.includes(letter))
  );
  const pool = targetedWords.length >= 4 ? targetedWords : practiceVocabulary;
  const selected = [];
  for (let i = 0; i < 14; i++) {
    selected.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return selected.join(" ");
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
  const mode = modeSelect.value;

  if (mode === "weak") {
    currentPassage = buildWeakKeyPassage();
  } else {
    const list = passageSets[mode];
    let next = list[Math.floor(Math.random() * list.length)];
    if (next === currentPassage && list.length > 1) {
      next = list[(list.indexOf(next) + 1) % list.length];
    }
    currentPassage = next;
  }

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