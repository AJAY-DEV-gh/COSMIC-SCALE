// ---------- Data ----------
// gravity = surface gravity relative to Earth, year = orbital period in Earth years
const worlds = [
  { name: "Mercury", dist: 1, gravity: 0.38,  year: 0.2408, color: "#b1a79b" },
  { name: "Venus",   dist: 2, gravity: 0.91,  year: 0.6152, color: "#e8c27a" },
  { name: "Earth",   dist: 3, gravity: 1.0,   year: 1,      color: "#4d8bff" },
  { name: "Moon",    dist: 3, gravity: 0.165, year: 1,      color: "#c9c9c9", note: "(age stays the same – it orbits Earth)" },
  { name: "Mars",    dist: 4, gravity: 0.38,  year: 1.8808, color: "#d9603b" },
  { name: "Jupiter", dist: 5, gravity: 2.34,  year: 11.862, color: "#d8a56e" },
  { name: "Saturn",  dist: 6, gravity: 1.06,  year: 29.457, color: "#e6d08f" },
  { name: "Uranus",  dist: 7, gravity: 0.92,  year: 84.011, color: "#7fe0e6" },
  { name: "Neptune", dist: 8, gravity: 1.19,  year: 164.79, color: "#3f5fe0" },
  { name: "Pluto",   dist: 9, gravity: 0.063, year: 247.94, color: "#c8a98f" }
];

const quizData = [
  { q: "Which planet would make you heaviest?", options: ["Mars", "Jupiter", "Venus", "Mercury"], answer: 1 },
  { q: "On which world would you weigh the least (of those listed)?", options: ["Pluto", "Earth", "Saturn", "Neptune"], answer: 0 },
  { q: "Which planet has the longest year?", options: ["Saturn", "Uranus", "Neptune", "Jupiter"], answer: 2 },
  { q: "Weight depends on gravity. Your MASS on Mars is...", options: ["Less than Earth", "More than Earth", "Exactly the same", "Zero"], answer: 2 },
  { q: "Which planet has a year shorter than 3 Earth months?", options: ["Mercury", "Venus", "Mars", "Earth"], answer: 0 }
];

// ---------- Weight & age calculator ----------
const form = document.getElementById("form");
const grid = document.getElementById("grid");
const results = document.getElementById("results");
const errorBox = document.getElementById("error");
const funBox = document.getElementById("fun");
let current = null;   // { weight, unit, age }
let sortMode = "distance";

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const weight = parseFloat(document.getElementById("weight").value);
  const age = parseFloat(document.getElementById("age").value);
  const unit = document.getElementById("unit").value;

  if (isNaN(weight) || weight <= 0 || weight > 500) {
    errorBox.textContent = "Please enter a valid weight between 1 and 500.";
    return;
  }
  if (isNaN(age) || age < 0 || age > 120) {
    errorBox.textContent = "Please enter a valid age between 0 and 120.";
    return;
  }
  errorBox.textContent = "";
  current = { weight, age, unit };
  results.classList.remove("hidden");
  render();
  results.scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelector(".chip.active").classList.remove("active");
    chip.classList.add("active");
    sortMode = chip.dataset.sort;
    if (current) render();
  });
});

function render() {
  const { weight, age, unit } = current;
  const list = worlds.map((w) => ({
    ...w,
    w: weight * w.gravity,
    a: w.name === "Moon" ? age : age / w.year
  }));

  if (sortMode === "weight") list.sort((x, y) => y.w - x.w);
  else if (sortMode === "age") list.sort((x, y) => y.a - x.a);
  else list.sort((x, y) => x.dist - y.dist);

  const maxW = Math.max(...list.map((x) => x.w));
  grid.innerHTML = "";
  list.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = i * 0.05 + "s";
    card.innerHTML = `
      <div class="planet" style="background: radial-gradient(circle at 30% 30%, ${p.color}, #111 130%)"></div>
      <h3>${p.name}</h3>
      <div class="big">${p.w.toFixed(1)} ${unit}</div>
      <div class="bar"><div style="width:0%" data-w="${(p.w / maxW) * 100}"></div></div>
      <div class="small-text">Age: <strong>${p.a < 10 ? p.a.toFixed(2) : p.a.toFixed(1)}</strong> years</div>
      ${p.note ? `<div class="small-text">${p.note}</div>` : ""}
    `;
    grid.appendChild(card);
  });

  // animate bars after insertion
  requestAnimationFrame(() => {
    grid.querySelectorAll(".bar div").forEach((b) => (b.style.width = b.dataset.w + "%"));
  });

  const jupiter = worlds.find((x) => x.name === "Jupiter");
  const pluto = worlds.find((x) => x.name === "Pluto");
  funBox.textContent =
    `On Jupiter you'd weigh ${(weight * jupiter.gravity).toFixed(1)} ${unit}, ` +
    `but on Pluto just ${(weight * pluto.gravity).toFixed(1)} ${unit} – you could jump like a superhero!`;
}

// ---------- Quiz ----------
const qEl = document.getElementById("question");
const optEl = document.getElementById("options");
const fbEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next");
const scoreEl = document.getElementById("score");
let qi = 0, score = 0;

function showQuestion() {
  const item = quizData[qi];
  qEl.textContent = `Q${qi + 1}/${quizData.length}: ${item.q}`;
  fbEl.textContent = "";
  nextBtn.classList.add("hidden");
  optEl.innerHTML = "";
  item.options.forEach((text, idx) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = text;
    btn.addEventListener("click", () => choose(idx));
    optEl.appendChild(btn);
  });
}

function choose(idx) {
  const item = quizData[qi];
  const buttons = optEl.querySelectorAll(".option");
  buttons.forEach((b) => (b.disabled = true));
  buttons[item.answer].classList.add("correct");
  if (idx === item.answer) {
    score++;
    fbEl.textContent = "Correct! 🚀";
  } else {
    buttons[idx].classList.add("wrong");
    fbEl.textContent = "Not quite – the right answer is highlighted.";
  }
  scoreEl.textContent = `Score: ${score}`;
  nextBtn.textContent = qi === quizData.length - 1 ? "See result" : "Next question";
  nextBtn.classList.remove("hidden");
}

nextBtn.addEventListener("click", () => {
  if (qi < quizData.length - 1) {
    qi++;
    showQuestion();
  } else {
    qEl.textContent = `Quiz complete! You scored ${score} out of ${quizData.length}.`;
    optEl.innerHTML = "";
    fbEl.textContent = score >= 4 ? "Astronaut level! 🧑‍🚀" : "Keep exploring and try again!";
    nextBtn.textContent = "Play again";
    nextBtn.onclick = () => { qi = 0; score = 0; scoreEl.textContent = ""; nextBtn.onclick = null; showQuestion(); };
  }
});

showQuestion();

// ---------- Animated starfield ----------
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  stars = Array.from({ length: Math.floor(canvas.width / 6) }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.2,
    s: Math.random() * 0.25 + 0.05,
    t: Math.random() * Math.PI * 2
  }));
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  stars.forEach((s) => {
    s.t += 0.02;
    s.y += s.s;
    if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
    ctx.globalAlpha = 0.5 + Math.sin(s.t) * 0.4;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
resize();
draw();
