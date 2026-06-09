const SESSION_KEY = "stressvox_history";

export function loadHistory() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveHistory(h) {
  try {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(h.slice(-20))
    );
  } catch {}
}