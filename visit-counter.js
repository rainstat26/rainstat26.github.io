const visitSessionKey = "academic-homepage.visit-session";
const visitSessionDuration = 8 * 60 * 60 * 1000;

function getVisitSession() {
  try {
    const now = Date.now();
    const stored = JSON.parse(localStorage.getItem(visitSessionKey));
    if (stored?.expires > now && typeof stored.id === "string") return stored.id;

    const id = crypto.randomUUID();
    localStorage.setItem(visitSessionKey, JSON.stringify({ id, expires: now + visitSessionDuration }));
    return id;
  } catch {
    return null;
  }
}

async function displayVisits(counter, endpoint) {
  try {
    if (endpoint.protocol === "file:") throw new Error("The counter requires a server.");

    const sessionId = getVisitSession();
    const request = sessionId ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    } : {};
    const response = await fetch(endpoint, { ...request, cache: "no-store" });
    if (!response.ok) throw new Error("Unable to read the visit count.");

    const { total, since } = await response.json();
    if (!Number.isSafeInteger(total) || total < 0) throw new Error("Invalid visit count.");

    const lang = document.documentElement.lang;
    if (since) {
      const time = counter.querySelector(".visit-since time");
      time.textContent = new Intl.DateTimeFormat(lang, {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: lang === "zh-CN" ? "long" : "short",
      }).format(new Date(since));
      time.dateTime = since;
      time.parentElement.hidden = false;
    }

    counter.querySelector(".visit-total").textContent = new Intl.NumberFormat(lang).format(total);
    counter.dataset.ready = "";
  } catch {
    const status = counter.querySelector(".visit-status");
    status.textContent = endpoint.protocol === "file:" ? counter.dataset.preview : counter.dataset.unavailable;
    status.hidden = false;
  }
}

const counter = document.querySelector(".visit-counter");
if (counter) displayVisits(counter, new URL("https://jiangyuhang.splendidpoppy65.chatgpt.site/api/visits"));
