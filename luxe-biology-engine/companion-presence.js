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

  // Mood Tracker: provide gentle, non-clinical support based on the selected check-in.
  if (page === "mood-tracker-refined.html") {
    const moodCard = document.querySelector(".mood-card");
    if (moodCard && !document.getElementById("violet-mood-support")) {
      const support = document.createElement("section");
      support.id = "violet-mood-support";
      support.style.cssText = "margin:18px auto;padding:20px 22px;border:1px solid #eadbd6;border-radius:22px;background:linear-gradient(115deg,#fffdf9,#fff1f3);color:#76645f;box-shadow:0 10px 26px rgba(115,83,72,.05)";
      support.innerHTML = "<div style='font:700 9px Arial;letter-spacing:2px;color:#b18e58'>A LITTLE COMPANION SUPPORT</div><h3 style='font:23px Georgia,serif;margin:6px 0;color:#876b57'>" + esc(companion.name || "Violet") + " is here with you ♡</h3><p id='violetMoodMessage' style='font:13px/1.65 Arial;color:#8e7d7d'>Choose the feeling that fits best. Violet will offer a gentle idea for caring for yourself in this moment.</p><button type='button' id='violetMoodPrompt' style='border:0;border-radius:999px;padding:10px 14px;background:linear-gradient(110deg,#c4a36a,#d99eae);color:white;font-weight:700;cursor:pointer'>Give me a gentle idea</button> <a href='" + CHAT_URL + "' style='font:700 11px Arial;color:#806579'>Talk with " + esc(companion.name || "Violet") + " ↗</a>";
      moodCard.insertAdjacentElement("afterend", support);
      const advice = {
        Happy:"I'm glad there's a little brightness in your day. Would you like to write down what helped this moment feel good, so you can remember it?",
        Calm:"Let's protect this peaceful feeling. Take one slow breath, relax your shoulders, and choose one thing you can do without rushing.",
        Neutral:"You don't have to feel a particular way. Maybe choose one small thing that would make today feel a little easier.",
        Sad:"I'm here beside you. You don't need to fix the feeling right away. Would a comforting song, a kind message to someone you trust, or a little rest help?",
        Angry:"Your feelings are allowed. If it feels safe, pause before reacting, give yourself some space, and try a few slow breaths.",
        Anxious:"Let's make the next step smaller. Notice your feet on the floor, name three things you can see, and choose just one manageable thing to do next."
      };
      const updateMood = () => {
        const chosen = document.querySelector(".mood-choice.selected");
        const message = document.getElementById("violetMoodMessage");
        if (chosen && message) message.textContent = advice[chosen.dataset.mood] || "I'm here with you. Take this one moment at a time.";
      };
      document.addEventListener("click", event => {
        if (event.target.closest(".mood-choice")) setTimeout(updateMood, 0);
        if (event.target.closest("#violetMoodPrompt")) {
          updateMood();
          const chosen = document.querySelector(".mood-choice.selected");
          const message = document.getElementById("violetMoodMessage");
          if (!chosen && message) message.textContent = "Start by choosing the feeling that fits best. There is no wrong answer, and you don't have to explain it.";
          if (chosen) { care.lastMood = chosen.dataset.mood || ""; record("mood-support", "Violet offered support for " + care.lastMood); }
        }
        if (event.target.closest(".mood-save")) {
          setTimeout(() => {
            const chosen = document.querySelector(".mood-choice.selected");
            if (chosen) { care.lastMood = chosen.dataset.mood || ""; record("mood", "Mood check-in: " + care.lastMood); updateMood(); }
          }, 0);
        }
      });
      updateMood();
    }
  }

  // Wellness Coach: replace the decorative person emoji with the saved Violet character.
  if (page === "luxe-wellness-coach.html") {
    const person = document.querySelector(".posture-visual .person");
    if (person) {
      person.textContent = "";
      person.id = "violetWellnessVisual";
      person.setAttribute("aria-label", (companion.name || "Violet") + " your wellness companion");
      person.style.cssText = "display:grid;place-items:center;width:100%;min-height:150px;overflow:hidden";
    }
    const status = document.querySelector(".posture-visual .status");
    if (status) status.textContent = "♡ Violet's Wellness Check-in";
    const postureTitle = document.querySelector(".posture-info h2");
    if (postureTitle) postureTitle.textContent = "A gentle posture reminder ♡";
    const postureText = document.querySelector(".posture-info p");
    if (postureText) postureText.textContent = "Violet is here to remind you to sit or stand comfortably, relax your shoulders, and take movement breaks. This is a wellness reminder, not a posture scan.";
    const info = document.querySelector(".posture-info");
    if (info && !document.getElementById("violetWellnessCoach")) {
      const coach = document.createElement("div");
      coach.id = "violetWellnessCoach";
      coach.style.cssText = "margin-top:14px;padding:14px 16px;border-radius:16px;background:#fff8f5;border:1px solid #eadbd6";
      coach.innerHTML = "<p id='violetWellnessMessage' style='font-size:13px;line-height:1.6;margin:4px 0 10px'><strong>" + esc(companion.name || "Violet") + " says:</strong> Let's make wellness feel gentle, not like another chore. Pick one small goal and celebrate when you finish it.</p><button type='button' id='violetWellnessTip' style='border:0;border-radius:999px;padding:9px 12px;background:linear-gradient(110deg,#c4a36a,#d99eae);color:#fff;font-size:11px;font-weight:700;cursor:pointer'>A little reset, please</button> <a href='" + CHAT_URL + "' style='font-size:11px;color:#806579'>Talk to " + esc(companion.name || "Violet") + " ↗</a>";
      info.appendChild(coach);
      const tips = [
        "Unclench your jaw, let your shoulders soften, and change position if you've been sitting for a while.",
        "Take a short movement break if it feels comfortable. A gentle walk or shoulder roll is enough.",
        "Choose one wellness goal for now. You can come back to the others later.",
        "Take a sip of water if you're thirsty, then give yourself credit for checking in."
      ];
      let tipIndex = 0;
      document.getElementById("violetWellnessTip").addEventListener("click", () => {
        tipIndex = (tipIndex + 1) % tips.length;
        document.getElementById("violetWellnessMessage").innerHTML = "<strong>" + esc(companion.name || "Violet") + " says:</strong> " + esc(tips[tipIndex]);
        care.experience += 1; record("wellness-support", "Shared a gentle wellness reminder");
      });
    }
  }

  // Planner helper: preview a suggested time-of-day sort before changing saved tasks.
  if (page === "my-planner.html") {
    const hero = document.querySelector(".hero");
    if (hero && !document.getElementById("violetPlannerHelper")) {
      const helper = document.createElement("section");
      helper.id = "violetPlannerHelper";
      helper.style.cssText = "margin:0 0 22px;padding:18px 20px;border:1px solid #eadbd6;border-radius:21px;background:linear-gradient(115deg,#fffdf9,#fff1f3);box-shadow:0 10px 26px rgba(115,83,72,.05);color:#76645f";
      helper.innerHTML = "<div style='font-size:9px;letter-spacing:2px;color:#b18e58;font-weight:700'>YOUR PLANNING COMPANION</div><h2 style='font:23px Georgia,serif;color:#876b57;margin:6px 0'>" + esc(companion.name || "Violet") + " can help organize ♡</h2><p style='font-size:12px;line-height:1.6'>Let Violet suggest a time-of-day arrangement for your unfinished daily tasks. She'll show you a preview first. Your homework, shopping, and Glow-Up lists will stay untouched.</p><button class='vph-primary' type='button' id='violetPlanPreview' style='border:0;border-radius:999px;padding:10px 14px;background:linear-gradient(110deg,#c4a36a,#d99eae);color:white;font-size:11px;font-weight:700;cursor:pointer'>Organize my day</button><div id='violetPlanPreviewBox' hidden aria-live='polite' style='margin-top:10px;padding:12px;border-radius:14px;background:white;border:1px solid #f0e4df;font-size:12px;line-height:1.7'></div><button type='button' id='violetPlanApply' hidden style='margin:8px 6px 0 0;border:1px solid #e7d5d5;border-radius:999px;padding:9px 12px;background:white;color:#806579;font-size:11px;font-weight:700;cursor:pointer'>Apply this arrangement</button><button type='button' id='violetPlanCancel' hidden style='margin-top:8px;border:1px solid #e7d5d5;border-radius:999px;padding:9px 12px;background:white;color:#806579;font-size:11px;font-weight:700;cursor:pointer'>Keep my current plan</button>";
      hero.insertAdjacentElement("afterend", helper);
      let proposed = null;
      const dayKey = () => document.getElementById("planDate")?.value || new Date().toISOString().slice(0,10);
      const readPlans = () => { try { return JSON.parse(localStorage.getItem("luxePlannerDailyV2") || "{}"); } catch { return {}; } };
      const writePlans = value => localStorage.setItem("luxePlannerDailyV2", JSON.stringify(value));
      const classify = (task, current) => {
        const t = String(task.text || "").toLowerCase();
        if (/\b(morning|breakfast|wake|skincare|meditat|stretch|workout|exercise)\b/.test(t)) return "morning";
        if (/\b(homework|assignment|study|class|lecture|work|meeting|errand|shop|project|appointment)\b/.test(t)) return "afternoon";
        if (/\b(evening|dinner|journal|wind.?down|bed|sleep|relax|shower)\b/.test(t)) return "evening";
        return current;
      };
      const box = document.getElementById("violetPlanPreviewBox");
      const apply = document.getElementById("violetPlanApply");
      const cancel = document.getElementById("violetPlanCancel");
      document.getElementById("violetPlanPreview").addEventListener("click", () => {
        const all = readPlans(), key = dayKey(), source = all[key] || {morning:[],afternoon:[],evening:[],notes:""};
        proposed = {morning:[],afternoon:[],evening:[],notes:source.notes || ""};
        ["morning","afternoon","evening"].forEach(period => (source[period] || []).forEach(task => {
          const target = task.done ? period : classify(task, period);
          proposed[target].push({...task});
        }));
        const labels = {morning:"Morning",afternoon:"Afternoon",evening:"Evening"};
        box.innerHTML = "<strong>Here's Violet's suggested arrangement:</strong><br>" +
          ["morning","afternoon","evening"].map(k => "<b>"+labels[k]+"</b>: "+(proposed[k].filter(t=>!t.done).map(t=>esc(t.text)).join(", ") || "No unfinished tasks")).join("<br>") +
          "<br><span style='color:#9a8589'>Completed tasks stay in their original time block. Your other lists and calendar events won't change.</span>";
        box.hidden = false; apply.hidden = false; cancel.hidden = false;
      });
      apply.addEventListener("click", () => {
        if (!proposed) return;
        const all = readPlans(); all[dayKey()] = proposed; writePlans(all);
        if (typeof window.renderDaily === "function") window.renderDaily();
        box.textContent = "Your daily tasks have been rearranged. Your other lists and calendar events were left as they were. ♡";
        apply.hidden = true; cancel.hidden = true; proposed = null;
        care.plannerWins = (care.plannerWins || 0) + 1; care.experience += 2;
        record("planner-organized", "Violet helped arrange the daily plan");
      });
      cancel.addEventListener("click", () => { proposed = null; box.hidden = true; apply.hidden = true; cancel.hidden = true; });
    }
  }

  // Render the existing saved creature with the same biology renderer used by Journal.
  import("./luxe-biology-engine/creature-generator.js").then(({deserializeCreature, renderCreature2D5D}) => {
    const visual = renderCreature2D5D(deserializeCreature(companion), {animate:false});
    const target = document.getElementById("violetSharedVisual");
    if (target) target.innerHTML = visual;
    const wellnessTarget = document.getElementById("violetWellnessVisual");
    if (wellnessTarget) {
      wellnessTarget.innerHTML = visual;
      wellnessTarget.style.maxWidth = "220px";
      wellnessTarget.style.margin = "0 auto";
      const svg = wellnessTarget.querySelector("svg");
      if (svg) {
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", (companion.name || "Violet") + " character");
      }
    }
  }).catch(() => {});
  paintStats();
  window.addEventListener("storage", event => {
    if (event.key === CARE_KEY) { care = read(CARE_KEY, care); paintStats(); }
  });
})();