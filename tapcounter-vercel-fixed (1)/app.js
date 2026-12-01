const surface = document.getElementById('tapSurface');
const countOutput = document.getElementById('count');
const subtext = document.getElementById('subtext');
const marker = document.getElementById('latestMarker');
const markerTime = document.getElementById('markerTime');
const ripple = document.getElementById('ripple');
const addButton = document.getElementById('add');
const subtractButton = document.getElementById('subtract');
const resetButton = document.getElementById('reset');
const historyToggle = document.getElementById('historyToggle');
const historyClose = document.getElementById('historyClose');
const historyPanel = document.getElementById('historyPanel');
const historyList = document.getElementById('historyList');
const historyBadge = document.getElementById('historyBadge');
const clearHistoryButton = document.getElementById('clearHistory');

const STORAGE_KEY = 'tap-counter-live-count';
const HISTORY_KEY = 'tap-counter-live-history';
let count = Math.max(0, Number.parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10) || 0);
let history = readHistory();

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, String(count));
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function renderHistory() {
  historyBadge.textContent = history.length.toLocaleString();
  if (!history.length) {
    historyList.innerHTML = '<p class="empty-history">No saved counts yet.</p>';
    return;
  }
  historyList.innerHTML = history.map((entry) => `
    <div class="history-entry">
      <strong>${Number(entry.count).toLocaleString()}</strong>
      <span>${entry.time}</span>
    </div>
  `).join('');
}

function render(message) {
  countOutput.textContent = count.toLocaleString();
  if (message) subtext.textContent = message;
  countOutput.classList.remove('bump');
  void countOutput.offsetWidth;
  countOutput.classList.add('bump');
}

function increment(message = 'Count saved automatically') {
  count += 1;
  save();
  render(message);
  return count;
}

function adjust(delta) {
  count = Math.max(0, count + delta);
  save();
  render(delta > 0 ? 'Added one tap' : 'Subtracted one tap');
}

function reset() {
  if (count > 0) {
    history.unshift({ count, time: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) });
    saveHistory();
  }
  count = 0;
  save();
  renderHistory();
  marker.classList.remove('show');
  markerTime.textContent = 'Waiting for a tap';
  subtext.textContent = history.length ? 'Count reset and saved to history' : 'Your counter is ready';
  render();
}

function toggleHistory(force) {
  const open = typeof force === 'boolean' ? force : !historyPanel.classList.contains('open');
  historyPanel.classList.toggle('open', open);
  historyPanel.setAttribute('aria-hidden', String(!open));
  historyToggle.setAttribute('aria-expanded', String(open));
}

function clearHistory() {
  if (!history.length) return;
  if (!window.confirm('Delete all saved counts permanently?')) return;
  history = [];
  saveHistory();
  renderHistory();
  subtext.textContent = 'Saved count history deleted';
}

function showLatestTap(x, y) {
  const safeX = Math.min(Math.max(x, 18), window.innerWidth - 18);
  const safeY = Math.min(Math.max(y, 18), window.innerHeight - 85);
  marker.style.left = `${safeX}px`;
  marker.style.top = `${safeY}px`;
  markerTime.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  ripple.style.left = `${safeX}px`;
  ripple.style.top = `${safeY}px`;
  marker.classList.remove('show');
  ripple.classList.remove('show');
  void marker.offsetWidth;
  marker.classList.add('show');
  ripple.classList.add('show');
  subtext.textContent = 'Latest tap captured';
}

surface.addEventListener('pointerdown', (event) => {
  if (event.target.closest('[data-control], .history-panel')) return;
  increment();
  showLatestTap(event.clientX, event.clientY);
}, { passive: true });

addButton.addEventListener('click', () => adjust(1));
subtractButton.addEventListener('click', () => adjust(-1));
resetButton.addEventListener('click', reset);
historyToggle.addEventListener('click', () => toggleHistory());
historyClose.addEventListener('click', () => toggleHistory(false));
clearHistoryButton.addEventListener('click', clearHistory);

document.addEventListener('pointerdown', (event) => {
  if (!historyPanel.classList.contains('open')) return;
  if (event.target.closest('.history-panel, #historyToggle')) return;
  toggleHistory(false);
}, true);

renderHistory();
render();
