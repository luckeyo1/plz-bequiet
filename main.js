// Constants
const DURATION = 60 * 60; // 1 hour in seconds

// State
let phase = 'intro'; // intro | active | done
let remaining = DURATION;
let timerId = null;
let endTime = null;

// DOM Elements
const mainTitle = document.getElementById('main-title');
const timerIcon = document.getElementById('timer-icon');
const timerLabel = document.getElementById('timer-label');
const timerValue = document.getElementById('timer-value');
const timerEndtime = document.getElementById('timer-endtime');
const progressCircle = document.getElementById('progress-circle');

const phaseIntro = document.getElementById('phase-intro');
const phaseActive = document.getElementById('phase-active');
const phaseDone = document.getElementById('phase-done');

const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');

const alarmAudio = document.getElementById('audio-alarm');

// Circle configuration
const circumference = 2 * Math.PI * 110;
progressCircle.style.strokeDasharray = circumference;
progressCircle.style.strokeDashoffset = circumference;

// Helpers
function formatTime(seconds) {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function updateUI() {
  // Hide all phases
  [phaseIntro, phaseActive, phaseDone].forEach(p => p.classList.remove('active'));

  if (phase === 'intro') {
    phaseIntro.classList.add('active');
    mainTitle.textContent = '무음 모드 설정';
    timerIcon.style.display = 'block';
    timerIcon.textContent = '🔕';
    timerLabel.textContent = 'QR 스캔 완료';
    timerValue.style.display = 'none';
    timerEndtime.style.display = 'none';
    progressCircle.classList.remove('animating');
    setProgress(0);
  } else if (phase === 'active') {
    phaseActive.classList.add('active');
    mainTitle.textContent = '몰입 중';
    timerIcon.style.display = 'none';
    timerLabel.textContent = '남은 시간';
    timerValue.style.display = 'block';
    timerValue.textContent = formatTime(remaining);
    timerEndtime.style.display = 'block';
    progressCircle.classList.add('animating');
    if (endTime) {
      const timeStr = new Date(endTime).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      timerEndtime.textContent = `${timeStr}까지`;
    }
    setProgress(((DURATION - remaining) / DURATION) * 100);
  } else if (phase === 'done') {
    phaseDone.classList.add('active');
    mainTitle.textContent = '감사합니다';
    timerIcon.style.display = 'block';
    timerIcon.textContent = '✓';
    timerLabel.textContent = '시간 종료';
    timerValue.style.display = 'none';
    timerEndtime.style.display = 'none';
    progressCircle.classList.remove('animating');
    setProgress(100);
  }
}

function setProgress(percent) {
  const offset = circumference * (1 - percent / 100);
  progressCircle.style.strokeDashoffset = offset;
}

function startTimer() {
  phase = 'active';
  endTime = Date.now() + remaining * 1000;
  updateUI();

  timerId = setInterval(() => {
    remaining = Math.round((endTime - Date.now()) / 1000);
    
    if (remaining <= 0) {
      clearInterval(timerId);
      remaining = 0;
      phase = 'done';
      alarmAudio.play().catch(e => console.log("Audio play failed:", e));
    }
    updateUI();
  }, 500);
}

function pauseTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    pauseBtn.textContent = '계속하기';
  } else {
    endTime = Date.now() + remaining * 1000;
    startTimer();
    pauseBtn.textContent = '일시 정지';
  }
}

function reset() {
  clearInterval(timerId);
  timerId = null;
  phase = 'intro';
  remaining = DURATION;
  endTime = null;
  pauseBtn.textContent = '일시 정지';
  updateUI();
}

// Events
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
restartBtn.addEventListener('click', reset);

// Initialize
updateUI();
