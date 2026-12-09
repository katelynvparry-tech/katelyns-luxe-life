/* Shared Violet presence + care state for Katelyn's Luxe Life.
   Uses the existing saved companion identity; never creates a second creature. */
(() => {
  const COMPANION_KEY = "luxe-life-companion-v1";
  const CARE_KEY = "luxe-violet-care-v1";
  const CHAT_URL = "luxe-lens-companion-chat.html";
  const JOURNAL_URL = "luxe-virtual-try-on.html";
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const companion = read(COMPANION_KEY, null);
  if (!companion || companion.creatureVersion !== 1) return;
  const today = new Date().toISOString().slice(0, 10);
  let care = read(CARE_KEY, null);
  if (!care || care.companionId !== companion.id) {
    care = { companionId: companion.id, happiness: 70, energy: 80, experience: 0, lastCareDate: "", lastMood: "", wellnessWins: 0, plannerWins: 0, history: [] };
  }
  const save = () => localStorage.setItem(CARE_KEY, JSON.stringify(care));
  const record = (kind, detail) => {
    care.history = Array.isArray(care.history) ? care.history : [];
    care.history.unshift({ kind, detail: String(detail || ""), at: new Date().toISOString() });
    care.history = care.history.slice(0, 30);
    care.lastCareDate = today;
    save();
    paintStats();
  };
  const clamp = n => Math.max(0, Math.min(100, n));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const stage = companion.growth?.stage || "baby";
  const biology = [companion.biologicalIdentity?.primary, ...(companion.biologicalIdentity?.secondary || [])].filter(Boolean).join(" · ") || "A little world of her own";
  const page = location.pathname.split("/").pop() || "index.html";
  const panel = document.createElement("section");
  panel.id = "violet-shared-presence";
  panel.setAttribute("aria-label", "Violet's shared companion care");
  panel.innerHTML = `
    <style>
      #violet-shared-presence{max-width:1040px;margin:18px auto 24px;padding:17px 19px;border:1px solid #e8d8c8;border-radius:22px;background:linear-gradient(115deg,#fffdf9,#fff4f5 58%,#f8f5ec);box-shadow:0 10px 28px rgba(115,83,72,.07);color:#705e60;font-family:Arial,sans-serif}
      #violet-shared-presence .vsp-row{display:flex;align-items:center;gap:15px;flex-wrap:wrap}
      #violet-shared-presence .vsp-visual{width:82px;height:82px;flex:0 0 82px;border-radius:19px;background:radial-gradient(circle,#fff 0,#f8eaf0 72%);display:grid;place-items:center;overflow:hidden}
      #violet-shared-presence .vsp-visual svg{width:100%;height:100%}
      #violet-shared-presence .vsp-main{flex:1;min-width:190px}
      #violet-shared-presence .vsp-eyebrow{font-size:9px;letter-spacing:2px;color:#b18e58;font-weight:700}
      #violet-shared-presence h2{font:24px Georgia,serif;margin:4px 0;color:#866c60}
      #violet-shared-presence p{font-size:12px;line-height:1.5;margin:3px 0;color:#8e7d7d}
      #violet-shared-presence .vsp-stats{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px}
      #violet-shared-presence .vsp-stat{font-size:11px;color:#88756e;background:#fff;border:1px solid #efe4dd;border-radius:999px;padding:6px 10px}
      #violet-shared-presence .vsp-actions{display:flex;gap:8px;flex-wrap:wrap}
      #violet-shared-presence button,#violet-shared-presence a{border:1px solid #e7d5d5;border-radius:999px;padding:9px 12px;background:#fff;color:#806579;text-decoration:none;font-size:11px;font-weight:700;cursor:pointer}
      #violet-shared-presence button.vsp-primary{background:linear-gradient(110deg,#c4a36a,#d99eae);color:#fff;border:0}
      #violet-shared-presence button:hover,#violet-shared-presence a:hover{transform:translateY(-1px)}
      #violet-shared-presence .vsp-note{font-size:10px;color:#a18e83;margin-top:9px}
      @media(max-width:600px){#violet-shared-presence{margin:14px 10px;padding:14px}#violet-shared-presence .vsp-visual{width:66px;height:66px;flex-basis:66px}#violet-shared-presence .vsp-actions{width:100%}}
    </style>
    <div class="vsp-row">
      <div class="vsp-visual" id="violetSharedVisual" aria-hidden="true">♡</div>
      <div class="vsp-main">
        <div class="vsp-eyebrow">ONE COMPANION · ONE SHARED CARE JOURNEY</div>
        <h2>${esc(companion.name || "Violet")} ♡</h2>
        <p>${esc(biology)} · ${esc(stage)} stage</p>
        <div class="vsp-stats">
          <span class="vsp-stat" id="vsp-happy">♡ Happiness ${care.happiness}%</span>
          <span class="vsp-stat" id="vsp-energy">✧ Energy ${care.energy}%</span>
          <span class="vsp-stat" id="vsp-growth">❀ Growth ${care.experience} XP</span>
        </div>
      </div>
      <div class="vsp-actions">
        <button class="vsp-primary" type="button" id="vsp-time">♡ Spend time</button>
        <button type="button" id="vsp-rest">☾ Rest together</button>
        <a href="${CHAT_URL}">Talk to ${esc(companion.name || "Violet")} ↗</a>
        <a href="${JOURNAL_URL}">My Journal ↗</a>
      </div>
    </div>
    <p class="vsp-note" id="vsp-note">Your companion identity and care progress are shared between these Luxe Life pages in this browser.</p>`;
  const anchor = (() => {
    if (page === "luxe-virtual-try-on.html") return document.querySelector(".voice-companion");
    if (page === "mood-tracker-refined.html") return document.querySelector(".site-top");
    if (page === "luxe-wellness-coach.html") return document.querySelector(".hero");
    if (page === "my-planner.html") return document.querySelector(".topbar");
    if (page === "luxe-lens-companion-chat.html") return document.querySelector("header");
    if (page === "Luxe-Lens-Redesigned.html") return document.querySelector("body > .max-w-7xl");
    return document.querySelector("main") || document.body.firstElementChild;
  })();
  if (anchor?.parentNode) anchor.insertAdjacentElement("afterend", panel);
  else document.body.prepend(panel);

  function paintStats() {
    const happy = document.getElementById("vsp-happy");
    const energy = document.getElementById("vsp-energy");
    const growth = document.getElementById("vsp-growth");
    if (happy) happy.textContent = "♡ Happiness " + care.happiness + "%";
    if (energy) energy.textContent = "✧ Energy " + care.energy + "%";
    if (growth) growth.textContent = "❀ Growth " + care.experience + " XP";
  }
  document.getElementById("vsp-time").addEventListener("click", () => {
    care.happiness = clamp(care.happiness + 5); care.energy = clamp(care.energy - 2); care.experience += 2;
    record("bonding", "Spent a little time together");
    document.getElementById("vsp-note").textContent = "A little shared moment made " + (companion.name || "your companion") + " feel loved. ♡";
  });
  document.getElementById("vsp-rest").addEventListener("click", () => {
    care.energy = clamp(care.energy + 6);
    record("rest", "Enjoyed a quiet rest together");
    document.getElementById("vsp-note").textContent = "A peaceful pause helped restore a little energy. ☾";
  });

  // Mood check-ins become part of Violet's shared companion context.
  if (page === "mood-tracker-refined.html") {
    document.addEventListener("click", event => {
      const button = event.target.closest("button.mood-save");
      if (!button) return;
      setTimeout(() => {
        const selected = document.querySelector(".mood-choice.selected");
        if (selected) { care.lastMood = selected.dataset.mood || selected.textContent.trim(); record("mood", care.lastMood); }
      }, 0);
    });
  }
  // Wellness rituals and completed goals contribute to shared care memories.
  if (page === "luxe-wellness-coach.html") {
    document.addEventListener("change", event => {
      if (event.target.matches(".goalCheck") && event.target.checked) {
        care.wellnessWins = (care.wellnessWins || 0) + 1;
        care.experience += 1;
        record("wellness", event.target.parentElement?.textContent.trim() || "Completed a wellness goal");
      }
    });
  }
  // Planner task/list completions add small growth experience.
  if (page === "my-planner.html") {
    ["toggleDaily", "toggleList"].forEach(name => {
      const original = window[name];
      if (typeof original !== "function") return;
      window[name] = function(...args) {
        const result = original.apply(this, args);
        try {
          const completed = name === "toggleDaily"
            ? document.querySelectorAll("#dailySections .task-row.done").length
            : document.querySelectorAll("#miniLists .task-row.done").length;
          care.plannerWins = (care.plannerWins || 0) + 1;
          care.experience += 1;
          record("planner", "Completed a planner item · " + completed + " shown complete");
        } catch {}
        return result;
      };
    });
  }
  // Render the existing saved creature with the same biology renderer used by Journal.
  import("./luxe-biology-engine/creature-generator.js").then(({deserializeCreature, renderCreature2D5D}) => {
    const target = document.getElementById("violetSharedVisual");
    if (target) target.innerHTML = renderCreature2D5D(deserializeCreature(companion), {animate:false});
  }).catch(() => {});
  paintStats();
  window.addEventListener("storage", event => {
    if (event.key === CARE_KEY) { care = read(CARE_KEY, care); paintStats(); }
  });
})();