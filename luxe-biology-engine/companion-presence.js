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

  // Replace the ordinary site navigation with one companion-led navigation.
  const installVioletNavigation = () => {
    if (document.getElementById("violet-companion-navigation")) return;
    const pageLinks = [
      ["⌂ Home", "Luxe-Lens-Redesigned.html", "Luxe-Lens-Redesigned.html"],
      ["♡ Login", "Luxe-Lens-Redesigned.html#login", "login"],
      ["♙ Profile", "Luxe-Lens-Redesigned.html#profile", "profile"],
      ["✧ My Companion", "luxe-lens-companion-chat.html", "luxe-lens-companion-chat.html"],
      ["♡ My Journal", "luxe-virtual-try-on.html", "luxe-virtual-try-on.html"],
      ["☼ Mood Tracker", "mood-tracker-refined.html", "mood-tracker-refined.html"],
      ["❀ Wellness Coach", "luxe-wellness-coach.html", "luxe-wellness-coach.html"],
      ["▦ Calendar", "my-planner.html", "my-planner.html"],
      ["☷ My Planner", "Luxe-Lens-Redesigned.html#planner", "planner"],
      ["📚 Homework", "Luxe-Lens-Redesigned.html#homework", "homework"],
      ["🛍 Shopping List", "Luxe-Lens-Redesigned.html#shopping", "shopping"],
      ["✨ Glow-Up Goals", "Luxe-Lens-Redesigned.html#glowup", "glowup"]
    ];
    const nav = document.createElement("nav");
    nav.id = "violet-companion-navigation";
    nav.setAttribute("aria-label", name + "'s navigation");
    nav.innerHTML = `
      <div class="violet-nav-inner">
        <a class="violet-nav-brand" href="Luxe-Lens-Redesigned.html" aria-label="Return to Luxe Life">
          <span class="violet-nav-orb">✧</span>
          <span><strong>${name}'s Luxe Life</strong><small>YOUR COMPANION, YOUR WORLD</small></span>
        </a>
        <div class="violet-nav-links" id="violetNavLinks"></div>
        <div class="violet-nav-actions" id="violetNavActions" aria-label="${name}'s actions on this page"></div>
      </div>`;
    const style = document.createElement("style");
    style.id = "violet-navigation-styles";
    style.textContent = `
      #violet-companion-navigation{position:relative;z-index:45;margin:0 auto 24px;padding:12px clamp(12px,3vw,30px);font-family:Arial,sans-serif}
      #violet-companion-navigation .violet-nav-inner{max-width:1320px;margin:0 auto;padding:13px 16px;border:1px solid #d8d2df;border-radius:22px;background:linear-gradient(110deg,#f1f5ef 0%,#f3eef8 48%,#fff8ef 100%);box-shadow:0 8px 24px rgba(93,91,115,.08);display:flex;align-items:center;gap:14px;flex-wrap:wrap}
      #violet-companion-navigation .violet-nav-brand{display:flex;align-items:center;gap:10px;color:#6f687e;text-decoration:none;white-space:nowrap;margin-right:auto}
      #violet-companion-navigation .violet-nav-orb{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff 0 15%,#c8d9d0 35%,#c9bddb 100%);color:#716b8c;font-size:21px;box-shadow:0 2px 10px #9e9ab433}
      #violet-companion-navigation .violet-nav-brand strong{display:block;font:600 14px Georgia,serif}
      #violet-companion-navigation .violet-nav-brand small{display:block;margin-top:3px;font-size:8px;letter-spacing:.15em;color:#91889a}
      #violet-companion-navigation .violet-nav-links,#violet-companion-navigation .violet-nav-actions{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap}
      #violet-companion-navigation .violet-nav-links a,#violet-companion-navigation .violet-nav-actions button{border:1px solid #dcd6e2;border-radius:999px;background:#ffffffc9;color:#71677e;padding:9px 12px;font:600 11px Arial,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;transition:all .2s}
      #violet-companion-navigation .violet-nav-links a:hover,#violet-companion-navigation .violet-nav-actions button:hover{background:#fff;border-color:#b9a9c9;transform:translateY(-1px)}
      #violet-companion-navigation .violet-nav-links a[aria-current="page"]{background:linear-gradient(110deg,#c9b4d8,#b8cec3);border-color:transparent;color:#514b62}
      #violet-companion-navigation .violet-nav-actions{padding-left:10px;border-left:1px solid #ded7e3}
      @media(max-width:850px){#violet-companion-navigation .violet-nav-inner{align-items:flex-start}#violet-companion-navigation .violet-nav-brand{width:100%}#violet-companion-navigation .violet-nav-actions{border-left:0;padding-left:0}}
      @media(max-width:560px){#violet-companion-navigation .violet-nav-links,#violet-companion-navigation .violet-nav-actions{justify-content:flex-start;width:100%}#violet-companion-navigation .violet-nav-links a,#violet-companion-navigation .violet-nav-actions button{padding:8px 10px;font-size:10px}}
    `;
    document.head.appendChild(style);

    // Remove the old six-link bar and the old main-app navigation wrapper.
    document.querySelectorAll(".luxe-global-nav").forEach(el => el.remove());
    const oldMainNav = document.getElementById("navigation");
    if (oldMainNav) {
      const wrapper = oldMainNav.closest(".sticky") || oldMainNav.parentElement?.parentElement;
      (wrapper || oldMainNav).remove();
    }

    const currentPage = pageLinks.find(item => item[2] === page);
    pageLinks.forEach(([label, href, key]) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      a.dataset.violetDestination = key;
      if (currentPage && currentPage[2] === key) a.setAttribute("aria-current", "page");
      a.addEventListener("click", event => {
        const destination = a.dataset.violetDestination;
        if (["login","profile","planner","homework","shopping","glowup"].includes(destination) && typeof window.showPage === "function") {
          event.preventDefault();
          if (destination === "homework" || destination === "shopping" || destination === "glowup") window.showPlannerSection(destination);
          else window.showPage(destination);
          nav.querySelectorAll(".violet-nav-links a").forEach(link => link.removeAttribute("aria-current"));
          a.setAttribute("aria-current","page");
        }
      });
      nav.querySelector("#violetNavLinks").appendChild(a);
    });

    const actionRoot = nav.querySelector("#violetNavActions");
    const action = (label, title, handler) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.title = title; b.addEventListener("click", handler);
      actionRoot.appendChild(b);
    };
    const scrollTo = selector => {
      const target = document.querySelector(selector);
      if (target) target.scrollIntoView({behavior:"smooth",block:"center"});
      return target;
    };
    const openChat = () => { location.href = CHAT_URL; };

    if (page === "luxe-virtual-try-on.html") {
      action("✎ Write with " + name, "Go to the journal writing area", () => { scrollTo("#writtenBody"); document.getElementById("writtenBody")?.focus({preventScroll:true}); });
      action("♫ Voice diary", "Open the audio diary controls", () => { scrollTo("#recordPanel"); document.querySelector('[data-mode="audio"]')?.click(); });
      action("♡ Talk together", "Go to your voice conversation", () => scrollTo("#journalCompanionStage"));
    } else if (page === "mood-tracker-refined.html") {
      action("☼ Check in together", "Choose your current mood", () => scrollTo("#mood-buttons"));
      action("♡ Violet's support", "See the response to your selected mood", () => scrollTo("#self-care-tip"));
      action("✧ Talk together", "Open your companion conversation", openChat);
    } else if (page === "luxe-wellness-coach.html") {
      action("❀ Wellness goals", "Go to today's wellness goals", () => scrollTo(".goalCheck"));
      action("💧 Hydration", "Go to your water tracker", () => scrollTo("#waterCount"));
      action("♡ Talk together", "Open your companion conversation", openChat);
    } else if (page === "my-planner.html") {
      action("▦ Today's plan", "Go to your daily plan", () => scrollTo("#dailySections"));
      action("✧ Organize with " + name, "Ask Violet to suggest an order for unfinished tasks", () => { const b=document.getElementById("violetOrganizeDay"); if(b){scrollTo("#dailySections");b.click();}else scrollTo("#dailySections"); });
      action("＋ Add calendar event", "Open the existing calendar event form", () => document.getElementById("openEvent")?.click());
    } else if (page === "luxe-lens-companion-chat.html") {
      action("♡ Start chatting", "Focus the conversation box", () => { scrollTo("#message"); document.getElementById("message")?.focus({preventScroll:true}); });
      action("✧ My identity", "Open your companion identity details", () => document.getElementById("openIdentity")?.click());
    } else {
      action("♡ Meet " + name, "Open your companion space", () => {
        if (typeof window.showPage === "function") window.showPage("companion");
        else openChat();
      });
      action("✧ Chat together", "Open your companion conversation", openChat);
    }

    // Put the companion navigation before the page content, below any page masthead.
    const anchor = document.querySelector("header") || document.querySelector("main") || document.body.firstElementChild;
    if (anchor && anchor.parentElement) anchor.insertAdjacentElement("beforebegin", nav);
    else document.body.insertAdjacentElement("afterbegin", nav);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installVioletNavigation, {once:true});
  else installVioletNavigation();

})();