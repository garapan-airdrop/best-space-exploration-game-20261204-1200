// The discovery log: the expedition's diary. Every find lands here with
// its mission clock, newest first, and the panel keeps the last eight.
export function createDiscoveryLog(listElement) {
  return { element: listElement, entries: [] };
}

function formatClock(elapsedSeconds) {
  const total = Math.max(0, Math.floor(elapsedSeconds));
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function addDiscovery(log, text, kind, elapsedSeconds) {
  const entry = { text, kind, at: formatClock(elapsedSeconds) };
  log.entries.unshift(entry);
  const item = document.createElement('li');
  item.className = `log-entry log-${kind}`;
  const time = document.createElement('span');
  time.className = 'log-time';
  time.textContent = entry.at;
  const body = document.createElement('span');
  body.className = 'log-text';
  body.textContent = text;
  item.append(time, body);
  log.element.prepend(item);
  while (log.element.children.length > 8) {
    log.element.removeChild(log.element.lastChild);
  }
  return entry;
}
