const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const modeButtons = document.querySelectorAll('.mode-btn');
const sessionCountEl = document.getElementById('session-count');

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');

let currentMode = 'focus';
let defaultMinutes = 25;
let timeLeft = defaultMinutes * 60;
let timerInterval = null;

// Kayıtlı verileri yükle
let completedSessions = Number(localStorage.getItem('pomodoroSessions')) || 0;
let tasks = JSON.parse(localStorage.getItem('pomodoroTasks')) || [];

sessionCountEl.textContent = completedSessions;
renderTasks();
updateDisplay();

// Web Audio API ile harici dosya gerektirmeyen bildirim sesi
function playBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(660, ctx.currentTime);
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.5);
}

function updateDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  timerDisplay.textContent = formatted;

  const modeLabels = { focus: 'Odaklan', short: 'Kısa Mola', long: 'Uzun Mola' };
  document.title = `${formatted} - ${modeLabels[currentMode]}`;
}

function startTimer() {
  if (timerInterval) return;

  startBtn.disabled = true;
  pauseBtn.disabled = false;

  timerInterval = setInterval(() => {
    timeLeft--;
    updateDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      playBeep();

      if (currentMode === 'focus') {
        completedSessions++;
        localStorage.setItem('pomodoroSessions', completedSessions);
        sessionCountEl.textContent = completedSessions;
      }

      startBtn.disabled = false;
      pauseBtn.disabled = true;
      timeLeft = defaultMinutes * 60;
      updateDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

function resetTimer() {
  pauseTimer();
  timeLeft = defaultMinutes * 60;
  updateDisplay();
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    modeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    currentMode = btn.dataset.mode;
    defaultMinutes = Number(btn.dataset.time);
    document.body.className = `mode-${currentMode}`;

    resetTimer();
  });
});

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// Görev Yönetimi
function saveTasks() {
  localStorage.setItem('pomodoroTasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;

    const span = document.createElement('span');
    span.textContent = task.text;
    span.addEventListener('click', () => {
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Sil';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    li.appendChild(span);
    li.appendChild(delBtn);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ text, completed: false });
  taskInput.value = '';
  saveTasks();
  renderTasks();
});