/* Violet's contextual in-page assistance.
   Uses the one saved companion identity and existing page interfaces.
   Does not create a separate companion panel or additional navigation. */
(() => {
  const COMPANION_KEY = "luxe-life-companion-v1";
  const CARE_KEY = "luxe-violet-care-v1";
  const CHAT_URL = "luxe-lens-companion-chat.html";
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const savedCompanion = read(COMPANION_KEY, null);
  const hasCompanion = !!(savedCompanion && savedCompanion.creatureVersion === 1);
  const companion = hasCompanion ? savedCompanion : { id: "not-created-yet", name: "Your Companion", creatureVersion: 1 };
  const name = companion.name || "Your Companion";
  const page = location.pathname.split("/").pop() || "index.html";
  let care = read(CARE_KEY, null);
  if (!care || care.companionId !== companion.id) {
    care = { companionId: companion.id, happiness: 70, energy: 80, experience: 0, lastCareDate: "", lastMood: "", wellnessWins: 0, plannerWins: 0, history: [] };
  }
  const saveCare = () => localStorage.setItem(CARE_KEY, JSON.stringify(care));
  const remember = (kind, detail, xp = 1) => {
    care.experience = (care.experience || 0) + xp;
    care.lastCareDate = new Date().toISOString().slice(0, 10);
    care.history = Array.isArray(care.history) ? care.history : [];
    care.history.unshift({ kind, detail: String(detail || ""), at: new Date().toISOString() });
    care.history = care.history.slice(0, 30);
    saveCare();
  };
  const advice = {
    Happy: "I'm glad there's some brightness in your day. What helped create this moment? You could write it down so you can remember it.",
    Calm: "Let's protect this peaceful feeling. Take one slow breath, soften your shoulders, and choose one thing you can do without rushing.",
    Neutral: "You don't have to feel a particular way. What's one small thing that would make today feel a little easier?",
    Sad: "You don't have to fix the feeling right away. Would a comforting song, a kind message to someone you trust, or a little rest help?",
    Angry: "Your feelings are allowed. If it feels safe, give yourself a little space before reacting and take a few slow breaths.",
    Anxious: "Let's make the next step smaller. Notice your feet on the floor, name three things you can see, and choose one manageable thing."
  };

  if (page === "mood-tracker-refined.html") {
    // Violet speaks through the page's existing Self-Care Tip area.
    const tip = document.getElementById("self-care-tip");
    const moodButtons = document.getElementById("mood-buttons");
    const reflect = document.getElementById("reflection");
    const update = () => {
      const chosen = document.querySelector(".mood-choice.selected");
      if (!tip || !chosen) return;
      const mood = chosen.dataset.mood || "Neutral";
      tip.textContent = name + " ♡ " + (advice[mood] || advice.Neutral);
      care.lastMood = mood;
      saveCare();
    };
    moodButtons?.addEventListener("click", event => {
      if (event.target.closest(".mood-choice")) setTimeout(update, 0);
    });
    document.querySelector(".mood-save")?.addEventListener("click", () => {
      setTimeout(() => {
        const chosen = document.querySelector(".mood-choice.selected");
        if (chosen) remember("mood", "Mood check-in: " + chosen.dataset.mood, 1);
      }, 0);
    });
    // A small inline prompt uses the existing reflection field, not a new card.
    if (reflect) {
      reflect.addEventListener("focus", () => {
        if (!reflect.value.trim() && !reflect.dataset.violetPrompted) {
          reflect.dataset.violetPrompted = "true";
          reflect.placeholder = name + " asks: What would feel supportive for you right now?";
        }
      });
    }
    update();
  }

  if (page === "luxe-wellness-coach.html") {
    // Violet becomes the character in the existing posture visual.
    const person = document.querySelector(".posture-visual .person");
    const status = document.querySelector(".posture-visual .status");
    const visualCaption = document.querySelector(".posture-visual p");
    const info = document.querySelector(".posture-info");
    const paragraphs = info ? info.querySelectorAll("p") : [];
    if (person) {
      person.textContent = "";
      person.id = "violetWellnessVisual";
      person.setAttribute("aria-label", name + ", your wellness companion");
      person.style.cssText = "display:grid;place-items:center;width:100%;min-height:150px;overflow:hidden";
    }
    if (status) status.textContent = "♡ " + name + " is checking in";
    if (visualCaption) visualCaption.textContent = "Your companion is here for your wellness journey";
    if (paragraphs[0]) paragraphs[0].textContent = name + " says: Sit or stand comfortably, soften your shoulders, and take a movement break when you need one. This is a gentle reminder, not a posture scan.";
    if (paragraphs[1]) paragraphs[1].textContent = "Small, kind habits count. Choose one wellness goal below and I'll celebrate the progress with you. ♡";

    import("./creature-generator.js").then(({ deserializeCreature, renderCreature2D5D }) => {
      const visual = renderCreature2D5D(deserializeCreature(companion), { animate: true });
      if (person) {
        person.innerHTML = visual;
        const svg = person.querySelector("svg");
        if (svg) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", name + " character"); }
      }
    }).catch(() => { if (person) person.textContent = "♡"; });

    document.addEventListener("change", event => {
      if (event.target.matches(".goalCheck") && event.target.checked) {
        care.wellnessWins = (care.wellnessWins || 0) + 1;
        remember("wellness", event.target.parentElement?.textContent.trim() || "Completed a wellness goal", 1);
      }
    });
    // Existing wellness controls remain the controls; Violet's message appears in existing copy.
    const water = document.getElementById("waterCount");
    if (water) water.setAttribute("aria-label", "Water goal progress");
  }

  if (page === "my-planner.html") {
    // Add one compact action inside the existing Daily Planner heading, not a new panel.
    const dailyPanel = [...document.querySelectorAll(".panel")].find(panel => panel.querySelector("#dailySections"));
    const panelHead = dailyPanel?.querySelector(".panel-head");
    const dateInput = document.getElementById("planDate");
    if (panelHead && !document.getElementById("violetOrganizeDay")) {
      const button = document.createElement("button");
      button.id = "violetOrganizeDay";
      button.type = "button";
      button.textContent = "♡ Ask " + name;
      button.title = "Let Violet suggest a gentle order for today's unfinished tasks";
      button.style.cssText = "border:1px solid #e8d6d1;border-radius:20px;background:#fff9f7;color:#8b6870;padding:8px 11px;font-size:11px;font-weight:600;cursor:pointer";
      panelHead.appendChild(button);
      button.addEventListener("click", () => {
        const date = dateInput?.value || new Date().toISOString().slice(0,10);
        if (typeof window.getPlan !== "function" || typeof window.savePlans !== "function" || typeof window.renderDaily !== "function") {
          if (typeof window.showToast === "function") window.showToast(name + " couldn't access the planner just now.");
          return;
        }
        const plan = window.getPlan(date);
        const classify = (task, current) => {
          const t = String(task.text || "").toLowerCase();
          if (/\b(morning|breakfast|wake|skincare|meditat|stretch|workout|exercise)\b/.test(t)) return "morning";
          if (/\b(homework|assignment|study|class|lecture|work|meeting|errand|shop|project|appointment)\b/.test(t)) return "afternoon";
          if (/\b(evening|dinner|journal|wind.?down|bed|sleep|relax|shower)\b/.test(t)) return "evening";
          return current;
        };
        const next = { morning: [], afternoon: [], evening: [], notes: plan.notes || "" };
        ["morning","afternoon","evening"].forEach(period => (plan[period] || []).forEach(task => {
          next[task.done ? period : classify(task, period)].push({ ...task });
        }));
        const before = ["morning","afternoon","evening"].flatMap(k => plan[k] || []).map(t => t.text).join("|");
        const after = ["morning","afternoon","evening"].flatMap(k => next[k]).map(t => t.text).join("|");
        if (before === after) {
          if (typeof window.showToast === "function") window.showToast(name + " thinks your day already looks nicely arranged. ♡");
          return;
        }
        if (!window.confirm(name + " suggests arranging your unfinished daily tasks by time of day. Your completed tasks, homework, shopping list, Glow-Up goals, and calendar events will stay unchanged. Apply her suggestion?")) return;
        ["morning","afternoon","evening"].forEach(k => { plan[k] = next[k]; });
        window.savePlans();
        window.renderDaily();
        remember("planner", "Helped organize the daily plan", 2);
        if (typeof window.showToast === "function") window.showToast(name + " helped organize your day. ♡");
      });
    }
    // Keep Violet's support contextual: focus the relevant existing list when a user starts adding.
    document.getElementById("dailySections")?.addEventListener("focusin", event => {
      if (event.target.matches("input")) event.target.title = name + " is cheering you on — one step at a time.";
    });
    ["toggleDaily","toggleList"].forEach(fn => {
      const original = window[fn];
      if (typeof original !== "function") return;
      window[fn] = function(...args) {
        const result = original.apply(this, args);
        const checked = fn === "toggleDaily"
          ? document.querySelector("#dailySections .task-row.done")
          : document.querySelector("#miniLists .task-row.done");
        if (checked) remember("planner", "Completed a planner item", 1);
        return result;
      };
    });
  }

})();
