// The ship's record: a newest-first list of what the pilot found, each line with a tone, a
// timestamp and a short message. Nothing here draws; the HUD reads the list.

export const TONE = {
  info: '#8ea3c4',
  fuel: '#7ef0b2',
  mineral: '#ffbe5c',
  relic: '#b59cff',
  warning: '#ff7f8a',
};

export function createLog() {
  return { entries: [] };
}

export function addLog(log, text, tone, time) {
  log.entries.unshift({ text, tone, time });
  if (log.entries.length > 30) log.entries.pop();
}

/** "T+02:41" from seconds of flight. */
export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `T+${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}
