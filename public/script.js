const MOODS = {
  Happy: {
    gradient: "linear-gradient(135deg,#FFDEE9,#B5FFFC)",
    color: "#333", // dark text for light background
    quotes: [
      "Keep shining — your smile matters! ✨",
      "Happiness looks good on you! 😄",
      "Joy is contagious — spread it!"
    ]
  },
  Calm: {
    gradient: "linear-gradient(135deg,#a8edea,#fed6e3)",
    color: "#333",
    quotes: [
      "Take a deep breath — you got this 💙",
      "Peace begins with a calm mind 🌿",
      "Relax, recharge, repeat."
    ]
  },
  Sad: {
    gradient: "linear-gradient(135deg,#434343,#000000)",
    color: "#fff", // white for dark background
    quotes: [
      "Storms pass — here for the rainbow 🌧️➡️🌈"
    ]
  },
  Energetic: {
    gradient: "linear-gradient(135deg,#f6d365,#fda085)",
    color: "#000000ff",
    quotes: [
      "Go smash it — energy on full! ⚡",
      "Unstoppable vibes only! 💥",
      "Fuel your fire and shine!"
    ]
  }
};


// ---- DOM ----
const quoteEl = document.getElementById("quote");
const serverStatusEl = document.getElementById("serverStatus");
const gptStatusEl = document.getElementById("gptStatus");
const gptToggle = document.getElementById("gptToggle");
const serverUrlInput = document.getElementById("serverUrl");
const randomBtn = document.getElementById("randomBtn");
const moodButtons = document.querySelectorAll(".mood-btn");

// helper: apply mood locally and request GPT quote optionally
async function applyMood(mood) {
  const info = MOODS[mood];
  if (!info) return;
   document.body.style.background = info.gradient; // gradient
  document.body.style.color = info.color;         // text color

  quoteEl.textContent = info.quotes[Math.floor(Math.random() * info.quotes.length)];

  localStorage.setItem("lastMood", mood);

  gptStatusEl.textContent = gptToggle.checked ? "on" : "off";

  if (gptToggle.checked) {
    const serverUrl = (serverUrlInput.value || "").trim();
    if (!serverUrl) {
      // no server configured — fallback, but don't error
      serverStatusEl.textContent = "no server";
      return;
    }
    serverStatusEl.textContent = "checking...";
    try {
      const res = await fetch(new URL("/generate-quote", serverUrl).toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood })
      });

      if (res.status === 501) {
        // server intentionally says "no API key" — graceful fallback
        serverStatusEl.textContent = "server (no key)";
        return;
      }

      if (!res.ok) {
        serverStatusEl.textContent = `server error (${res.status})`;
        return;
      }

      const data = await res.json();
      if (data?.quote) {
        quoteEl.textContent = data.quote;
        serverStatusEl.textContent = "ok";
      } else {
        serverStatusEl.textContent = "no quote";
      }
    } catch (err) {
      // CATCH: network or CORS or server down — don't throw, just report
      serverStatusEl.textContent = "unreachable";
      console.warn("Server fetch failed:", err);
    }
  } else {
    // not using GPT
    serverStatusEl.textContent = "off";
  }
}

// attach events
moodButtons.forEach(btn => {
  btn.addEventListener("click", () => applyMood(btn.dataset.mood));
});
randomBtn.addEventListener("click", () => {
  const keys = Object.keys(MOODS);
  const rnd = keys[Math.floor(Math.random() * keys.length)];
  applyMood(rnd);
});

// load last mood on start
window.addEventListener("load", () => {
  const last = localStorage.getItem("lastMood");
  if (last && MOODS[last]) applyMood(last);
  // initial statuses
  gptStatusEl.textContent = gptToggle.checked ? "on" : "off";
  serverStatusEl.textContent = serverUrlInput.value ? "unknown" : "no server";
});
