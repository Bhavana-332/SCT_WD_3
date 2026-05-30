/* ============================================================
   RaceGrid — Formula 1 Inspired Tic Tac Toe
   script.js
   ============================================================ */

const $ = (id) => document.getElementById(id);
const board = $("board");
const cells = Array.from(document.querySelectorAll(".cell"));
const turnText = $("turnText");
const lights = document.querySelectorAll(".lights i");
const setupPanel = $("setupPanel");
const gameArea = $("gameArea");
const nameXInput = $("nameX");
const nameOInput = $("nameO");
const labelX = $("labelX");
const labelO = $("labelO");
const scoreXEl = $("scoreX");
const scoreOEl = $("scoreO");
const scoreDEl = $("scoreD");
const barX = $("barX");
const barO = $("barO");
const barD = $("barD");
const hudMode = $("hudMode");
const hudRound = $("hudRound");
const hudStatus = $("hudStatus");
const startBtn = $("startBtn");
const restartBtn = $("restartBtn");
const newMatchBtn = $("newMatchBtn");
const backBtn = $("backBtn");
const modal = $("modal");
const modalTitle = $("modalTitle");
const modalSub = $("modalSub");
const modalRestart = $("modalRestart");
const modalClose = $("modalClose");
const confettiCanvas = $("confetti");
const modeBtns = document.querySelectorAll(".mode-btn");
const themeToggle = $("themeToggle");

const state = {
  mode: "pvp",
  board: Array(9).fill(""),
  current: "X",
  names: { X: "Player X", O: "Player O" },
  scores: { X: 0, O: 0, D: 0 },
  round: 1,
  locked: false,
  gameOver: false,
};

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

const savedTheme = localStorage.getItem("racegrid-theme") || "dark";
document.documentElement.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("racegrid-theme", next);
});

modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.mode = btn.dataset.mode;
    if (state.mode === "pvc") {
      nameOInput.value = "Computer";
      nameOInput.disabled = true;
    } else {
      if (nameOInput.value === "Computer") nameOInput.value = "Jordan";
      nameOInput.disabled = false;
    }
  });
});

startBtn.addEventListener("click", () => {
  state.names.X = (nameXInput.value || "Player X").trim().slice(0, 14);
  state.names.O = state.mode === "pvc" ? "Computer" : (nameOInput.value || "Player O").trim().slice(0, 14);
  labelX.textContent = state.names.X;
  labelO.textContent = state.names.O;
  hudMode.textContent = state.mode === "pvc" ? "PvC" : "PvP";
  setupPanel.classList.add("hidden");
  gameArea.classList.remove("hidden");
  resetRound(true);
});

cells.forEach((cell) => {
  cell.addEventListener("click", () => handleMove(parseInt(cell.dataset.i, 10)));
});

function handleMove(i) {
  if (state.locked || state.gameOver) return;
  if (state.board[i] !== "") return;
  placeMark(i, state.current);
  const result = checkResult();
  if (result.winner) return endGame(result);
  if (result.draw) return endGame(result);
  state.current = state.current === "X" ? "O" : "X";
  updateTurnUI();
  if (state.mode === "pvc" && state.current === "O" && !state.gameOver) {
    state.locked = true;
    setTimeout(() => {
      const move = computerMove();
      if (move !== -1) {
        placeMark(move, "O");
        const r = checkResult();
        if (r.winner || r.draw) {
          endGame(r);
        } else {
          state.current = "X";
          updateTurnUI();
        }
      }
      state.locked = false;
    }, 480);
  }
}

function placeMark(i, mark) {
  state.board[i] = mark;
  const cell = cells[i];
  cell.textContent = mark;
  cell.classList.add(mark.toLowerCase(), "placed");
  cell.disabled = true;
}

function checkResult() {
  for (const line of WIN_LINES) {
    const [a,b,c] = line;
    if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
      return { winner: state.board[a], line };
    }
  }
  if (state.board.every((v) => v !== "")) return { draw: true };
  return {};
}

function endGame(result) {
  state.gameOver = true;
  state.locked = true;
  if (result.winner) {
    result.line.forEach((i) => cells[i].classList.add("win"));
    const winnerName = state.names[result.winner];
    state.scores[result.winner] += 1;
    updateScores();
    hudStatus.textContent = "FINISHED";
    showModal(`🏁 ${winnerName} Wins the Grand Prix!`, "Podium secured • Champagne time");
    launchConfetti(result.winner === "X");
  } else if (result.draw) {
    state.scores.D += 1;
    updateScores();
    hudStatus.textContent = "DRAW";
    showModal("🏳 Race Ended in a Tie", "No podium today — reset the grid");
  }
}

function computerMove() {
  let move = findBestLine("O");
  if (move !== -1) return move;
  move = findBestLine("X");
  if (move !== -1) return move;
  if (state.board[4] === "") return 4;
  const corners = [0,2,6,8].filter((i) => state.board[i] === "");
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  const sides = [1,3,5,7].filter((i) => state.board[i] === "");
  if (sides.length) return sides[Math.floor(Math.random() * sides.length)];
  return -1;
}

function findBestLine(mark) {
  for (const [a,b,c] of WIN_LINES) {
    const line = [state.board[a], state.board[b], state.board[c]];
    const marks = line.filter((v) => v === mark).length;
    const empties = line.filter((v) => v === "").length;
    if (marks === 2 && empties === 1) {
      if (state.board[a] === "") return a;
      if (state.board[b] === "") return b;
      if (state.board[c] === "") return c;
    }
  }
  return -1;
}

function updateTurnUI() {
  const name = state.names[state.current];
  turnText.textContent = `${name} (${state.current}) to move`;
  lights.forEach((l, idx) => {
    l.classList.toggle("on", state.current === "X" ? idx < 3 : idx >= 2);
  });
}

function updateScores() {
  scoreXEl.textContent = state.scores.X;
  scoreOEl.textContent = state.scores.O;
  scoreDEl.textContent = state.scores.D;
  const total = Math.max(1, state.scores.X + state.scores.O + state.scores.D);
  barX.style.width = (state.scores.X / total) * 100 + "%";
  barO.style.width = (state.scores.O / total) * 100 + "%";
  barD.style.width = (state.scores.D / total) * 100 + "%";
}

function resetRound(initial = false) {
  state.board = Array(9).fill("");
  state.current = "X";
  state.gameOver = false;
  state.locked = false;
  if (!initial) state.round += 1;
  hudRound.textContent = state.round;
  hudStatus.textContent = "RACING";
  cells.forEach((c) => {
    c.textContent = "";
    c.disabled = false;
    c.classList.remove("x","o","win","placed");
  });
  updateTurnUI();
  updateScores();
}

function newMatch() {
  state.scores = { X: 0, O: 0, D: 0 };
  state.round = 0;
  resetRound();
}

restartBtn.addEventListener("click", () => { hideModal(); resetRound(); });
newMatchBtn.addEventListener("click", () => { hideModal(); newMatch(); });
modalRestart.addEventListener("click", () => { hideModal(); resetRound(); });
modalClose.addEventListener("click", hideModal);
backBtn.addEventListener("click", () => {
  hideModal();
  gameArea.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  newMatch();
});

function showModal(title, sub) {
  modalTitle.textContent = title;
  modalSub.textContent = sub;
  modal.classList.remove("hidden");
}
function hideModal() {
  modal.classList.add("hidden");
  stopConfetti();
}

let confettiRAF = null;
function launchConfetti(isX) {
  const ctx = confettiCanvas.getContext("2d");
  const rect = modal.querySelector(".modal").getBoundingClientRect();
  confettiCanvas.width = rect.width;
  confettiCanvas.height = rect.height;
  const colors = isX
    ? ["#e10600","#ff7a18","#ffffff","#ffd166"]
    : ["#00e0ff","#ffffff","#7df9ff","#ff7a18"];
  const particles = Array.from({ length: 90 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: -10 - Math.random() * 60,
    r: 3 + Math.random() * 4,
    vx: -2 + Math.random() * 4,
    vy: 2 + Math.random() * 3,
    rot: Math.random() * Math.PI,
    vr: -0.2 + Math.random() * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  let frames = 0;
  const maxFrames = 180;
  function tick() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.05;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      ctx.restore();
    });
    frames++;
    if (frames < maxFrames) confettiRAF = requestAnimationFrame(tick);
  }
  stopConfetti();
  confettiRAF = requestAnimationFrame(tick);
}
function stopConfetti() {
  if (confettiRAF) cancelAnimationFrame(confettiRAF);
  const ctx = confettiCanvas.getContext("2d");
  ctx && ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

updateTurnUI();
updateScores();
