// Timer states and durations (in seconds)
const STATE = { FOCUS: 'focus', SHORT_BREAK: 'shortBreak', LONG_BREAK: 'longBreak' };
const DURATIONS = {
  [STATE.FOCUS]: 25 * 60,
  [STATE.SHORT_BREAK]: 5 * 60,
  [STATE.LONG_BREAK]: 15 * 60
};
const LABELS = {
  [STATE.FOCUS]: '专 注',
  [STATE.SHORT_BREAK]: '短 休 息',
  [STATE.LONG_BREAK]: '长 休 息'
};
const STATE_CSS = {
  [STATE.FOCUS]: 'state-focus',
  [STATE.SHORT_BREAK]: 'state-shortBreak',
  [STATE.LONG_BREAK]: 'state-longBreak'
};

let currentState = STATE.FOCUS;
let timeLeft = DURATIONS[STATE.FOCUS];
let completedRounds = 0;
let timerInterval = null;
let isRunning = false;

// DOM refs
const timerText = document.getElementById('timerText');
const timerCircle = document.getElementById('timerCircle');
const statusEl = document.getElementById('status');
const btnStart = document.getElementById('btnStart');
const btnReset = document.getElementById('btnReset');
const roundsContainer = document.getElementById('rounds');
const cardFocus = document.getElementById('cardFocus');
const cardShortBreak = document.getElementById('cardShortBreak');
const cardLongBreak = document.getElementById('cardLongBreak');

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function updateDisplay() {
  timerText.textContent = formatTime(timeLeft);
  statusEl.textContent = LABELS[currentState];

  // Update circle state class
  timerCircle.classList.remove('state-focus', 'state-shortBreak', 'state-longBreak');
  timerCircle.classList.add(STATE_CSS[currentState]);

  // Update round dots
  const dots = roundsContainer.querySelectorAll('.dot');
  dots.forEach((dot, i) => {
    dot.classList.remove('filled', 'state-focus', 'state-shortBreak', 'state-longBreak');
    if (i < completedRounds) {
      dot.classList.add('filled', STATE_CSS[currentState]);
    }
  });
}

function tick() {
  timeLeft--;

  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    btnStart.textContent = '开 始';
    switchToNextState();
    return;
  }

  updateDisplay();
}

function switchMode(newState) {
  if (currentState === newState && isRunning) return;

  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;
  currentState = newState;
  timeLeft = DURATIONS[newState];
  btnStart.textContent = '开 始';
  updateDisplay();
  updateModeCards();
}

function updateModeCards() {
  [cardFocus, cardShortBreak, cardLongBreak].forEach(card => {
    card.classList.remove('active', 'focus', 'shortBreak', 'longBreak');
  });

  if (currentState === STATE.FOCUS) {
    cardFocus.classList.add('active', 'focus');
  } else if (currentState === STATE.SHORT_BREAK) {
    cardShortBreak.classList.add('active', 'shortBreak');
  } else if (currentState === STATE.LONG_BREAK) {
    cardLongBreak.classList.add('active', 'longBreak');
  }
}

function switchToNextState() {
  if (currentState === STATE.FOCUS) {
    completedRounds++;
    if (completedRounds % 4 === 0) {
      currentState = STATE.LONG_BREAK;
    } else {
      currentState = STATE.SHORT_BREAK;
    }
  } else {
    currentState = STATE.FOCUS;
  }

  timeLeft = DURATIONS[currentState];
  updateDisplay();
  updateModeCards();
  showNotification();
}

function showNotification() {
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification('番茄钟', { body: LABELS[currentState] + ' 时间到！' });
  }
}

function startTimer() {
  if (isRunning) {
    // Pause
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    btnStart.textContent = '开 始';
    return;
  }

  // Request notification permission on first start
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  isRunning = true;
  btnStart.textContent = '暂 停';
  timerInterval = setInterval(tick, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;
  currentState = STATE.FOCUS;
  timeLeft = DURATIONS[STATE.FOCUS];
  completedRounds = 0;
  btnStart.textContent = '开 始';
  updateDisplay();
  updateModeCards();
}

btnStart.addEventListener('click', startTimer);
btnReset.addEventListener('click', resetTimer);
cardFocus.addEventListener('click', () => switchMode(STATE.FOCUS));
cardShortBreak.addEventListener('click', () => switchMode(STATE.SHORT_BREAK));
cardLongBreak.addEventListener('click', () => switchMode(STATE.LONG_BREAK));

// Initial display
updateDisplay();
updateModeCards();
