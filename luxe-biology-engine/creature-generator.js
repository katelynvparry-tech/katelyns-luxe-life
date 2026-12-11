/*
==================================================
 KATELYN'S LUXE LIFE
 2.5D BIOLOGICAL COMPANION GENERATOR
 Version 1
==================================================

This module creates a persistent, seed-based companion
from a hatched egg. It does not modify the egg or storage.

The returned visual is layered SVG with gradients, depth,
soft shadows, and subtle motion: a lightweight 2.5D style.
*/

const BIOLOGICAL_PALETTES = {
  jellyfish: {
    name: "Oceanic",
    colors: ["#A8E5E5", "#65B9C2", "#E4FFFF"]
  },
  fungi: {
    name: "Mycelium",
    colors: ["#C9B9F1", "#9481C9", "#F2EDFF"]
  },
  plants: {
    name: "Botanical",
    colors: ["#B9D8AD", "#7FA77B", "#EFF8DF"]
  },
  anemone: {
    name: "Reef",
    colors: ["#F4A9B8", "#D87591", "#FFE5EC"]
  }
};

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16)
  ];
}

function rgbToHex(rgb) {
  return "#" + rgb.map(value =>
    Math.round(Math.max(0, Math.min(255, value)))
      .toString(16).padStart(2, "0")
  ).join("");
}

// Blend real species palettes. Primary biology has twice the
// influence of each secondary species; no random preset is chosen.
function createBiologicalPalette(influences) {
  const valid = influences
    .map(id => BIOLOGICAL_PALETTES[id])
    .filter(Boolean);

  if (!valid.length) {
    return {
      name: "Natural",
      colors: ["#D8C9D8", "#A995B0", "#F8EFF8"]
    };
  }

  const colors = [0, 1, 2].map(colorIndex => {
    const rgbValues = valid.map(palette =>
      hexToRgb(palette.colors[colorIndex])
    );

    const blended = [0, 1, 2].map(channel => {
      const total = rgbValues.reduce(
        (sum, rgb, index) =>
          sum + rgb[channel] * (index === 0 ? 2 : 1),
        0
      );
      return total / (rgbValues.length + 1);
    });

    return rgbToHex(blended);
  });

  return {
    name: valid.length === 1
      ? valid[0].name
      : valid.map(palette => palette.name).join(" + "),
    colors
  };
}

const EYE_STYLES = ["moon", "oval", "spark"];
const BODY_SHAPES = ["orb", "bell", "pod", "cluster"];

function hashString(value) {
  let hash = 2166136261;
  const text = String(value);

  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function seededRandom(seed) {
  let state = hashString(seed) || 1;

  return function random() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function choose(items, random, fallback) {
  return Array.isArray(items) && items.length
    ? items[Math.floor(random() * items.length)]
    : fallback;
}

function unique(items) {
  return [...new Set((items || []).filter(Boolean))];
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getStage(ageDays) {
  if (ageDays < 7) return "baby";
  if (ageDays < 30) return "juvenile";
  return "adult";
}

function getInfluenceIds(egg) {
  const identity = egg?.biologicalIdentity;

  if (!identity?.primary) {
    throw new Error("The egg is missing its primary biological identity.");
  }

  return {
    primary: identity.primary,
    secondary: unique(identity.secondary || []).filter(
      id => id !== identity.primary
    )
  };
}

/*
 * Creates a companion only after the egg has been explicitly hatched.
 * The same egg seed always creates the same base companion.
 */
export function createCreatureFromEgg(egg, options = {}) {
  if (!egg?.development?.hatchedAt) {
    throw new Error("This egg must be hatched before its companion is revealed.");
  }

  const ids = getInfluenceIds(egg);
  const seed = String(options.seed || egg.seed || egg.createdAt || "luxe-companion");
  const random = seededRandom(seed + ":companion");
  const primary = ids.primary.toLowerCase();
  const influences = [primary, ...ids.secondary.map(id => id.toLowerCase())];
  const palette = createBiologicalPalette(influences);

  const traits = {
    movement: unique(egg.behavior?.movement || []),
    textures: unique(egg.shell?.textures || []),
    patterns: unique(egg.shell?.patterns || []),
    extensions: unique(egg.shell?.architecture?.extensions || []),
    growth: unique(egg.shell?.architecture?.growthPatterns || []),
    environment: unique(egg.environment?.influences || [])
  };

  const shapeSource = String(egg.shell?.architecture?.baseShape || "").toLowerCase();

  // The primary species determines the recognizable core body plan.
  // Secondary species contribute structural features through appendages,
  // textures, growth patterns and markings below.
  let bodyShape = "orb";
  if (primary.includes("jellyfish") || primary.includes("anemone")) bodyShape = "bell";
  else if (primary.includes("plant") || primary.includes("succulent")) bodyShape = "pod";
  else if (primary.includes("fung") || primary.includes("mushroom")) bodyShape = "cluster";
  else if (primary.includes("sponge")) bodyShape = "sponge";
  else if (primary.includes("coral")) bodyShape = "coral";
  else if (primary.includes("oyster") || primary.includes("mussel") || primary.includes("clam")) bodyShape = "shell";
  else if (primary.includes("squirt")) bodyShape = "vase";
  else if (primary.includes("lily")) bodyShape = "crinoid";

  // Retain explicit egg architecture when it carries a distinct form.
  if (shapeSource.includes("cluster")) bodyShape = "cluster";
  else if (shapeSource.includes("pod") || shapeSource.includes("teardrop")) bodyShape = "pod";
  else if (shapeSource.includes("bell")) bodyShape = "bell";

  const appendageTypes = [];
  if (influences.includes("jellyfish") || influences.includes("anemone")) {
    appendageTypes.push("tendrils");
  }
  if (influences.includes("plants")) appendageTypes.push("leaves");
  if (influences.includes("fungi")) appendageTypes.push("spore-caps");
  if (!appendageTypes.length) appendageTypes.push("frills");

  const individualId = "alien-" + hashString(String(egg.id || seed + ":" + (egg.createdAt || Date.now()) + ":" + Math.random())).toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  const speciesId = String(
    egg.organismId ||
    egg.speciesId ||
    egg.biologicalIdentity?.organismId ||
    egg.biologicalIdentity?.speciesId ||
    egg.biologicalIdentity?.organism?.id ||
    primary
  );
  const speciesName = String(
    egg.organismName ||
    egg.speciesName ||
    egg.biologicalIdentity?.organismName ||
    egg.biologicalIdentity?.speciesName ||
    egg.biologicalIdentity?.organism?.name ||
    egg.biologicalIdentity?.primaryName ||
    speciesId
  );
  const scientificName = String(
    egg.scientificName ||
    egg.biologicalIdentity?.scientificName ||
    egg.biologicalIdentity?.organism?.scientificName ||
    ""
  );
  const planetId = String(egg.planetId || egg.biologicalIdentity?.planetId || "");
  const parentIds = unique(egg.parentIds || egg.ancestry?.parentIds || []);

  return {
    creatureVersion: 1,
    id: individualId,
    individualId,
    eggId: egg.id || null,
    seed,
    name: options.name || "Your Little Luxe",
    biologicalIdentity: {
      primary: ids.primary,
      secondary: ids.secondary,
      planetId,
      speciesId,
      speciesName,
      scientificName,
      parentIds,
      identityVersion: 2
    },
    appearance: {
      palette: { name: palette.name, colors: [...palette.colors] },
      bodyShape,
      eyeStyle: choose(EYE_STYLES, random, "oval"),
      eyeSpacing: Number((0.82 + random() * 0.36).toFixed(2)),
      appendageTypes,
      appendageCount: 2 + Math.floor(random() * 5),
      glow: influences.includes("jellyfish") || influences.includes("anemone"),
      translucent: influences.includes("jellyfish"),
      freckles: influences.includes("fungi"),
      leafVeins: influences.includes("plants"),
      surfacePattern: choose(traits.patterns, random, "soft organic markings")
    },
    traits,
    growth: {
      ageDays: 0,
      stage: "baby",
      experience: 0,
      lastUpdatedAt: new Date().toISOString()
    },
    personality: {
      energy: choose(["gentle", "curious", "playful", "dreamy"], random, "curious"),
      social: choose(["shy", "friendly", "affectionate", "independent"], random, "friendly"),
      favoriteEnvironment: choose(traits.environment, random, "luxe habitat")
    },
    createdAt: new Date().toISOString()
  };
}

/* Returns a new creature object with its growth stage updated. */
export function updateCreatureGrowth(creature, ageDays, now = new Date()) {
  if (!creature?.growth) {
    throw new Error("A valid companion is required.");
  }

  const safeAge = Math.max(0, Number(ageDays) || 0);

  return {
    ...creature,
    growth: {
      ...creature.growth,
      ageDays: safeAge,
      stage: getStage(safeAge),
      lastUpdatedAt: new Date(now).toISOString()
    }
  };
}

/* Adds care experience without changing the companion's identity. */
export function addCreatureExperience(creature, amount = 1) {
  if (!creature?.growth) {
    throw new Error("A valid companion is required.");
  }

  return {
    ...creature,
    growth: {
      ...creature.growth,
      experience: Math.max(0, (Number(creature.growth.experience) || 0) + (Number(amount) || 0))
    }
  };
}

/* Changes only supported cosmetic settings; biological identity stays intact. */
export function customizeCreature(creature, changes = {}) {
  if (!creature?.appearance) {
    throw new Error("A valid companion is required.");
  }

  const appearance = { ...creature.appearance };

  if (typeof changes.name === "string" && changes.name.trim()) {
    return {
      ...creature,
      name: changes.name.trim().slice(0, 32),
      appearance
    };
  }

  if (Array.isArray(changes.colors) && changes.colors.length >= 3) {
    appearance.palette = {
      ...appearance.palette,
      colors: changes.colors.slice(0, 3).map(String)
    };
  }

  if (EYE_STYLES.includes(changes.eyeStyle)) {
    appearance.eyeStyle = changes.eyeStyle;
  }

  return { ...creature, appearance };
}


/* Deterministic developmental traits; never mutates the saved companion. */
export function deriveBiologicalEvolution(creature) {
  if (!creature?.appearance) throw new Error("A valid companion is required.");
  const primary = String(creature.biologicalIdentity?.primary || "").toLowerCase();
  const secondary = unique(creature.biologicalIdentity?.secondary || []).map(x => String(x).toLowerCase());
  const stage = creature.growth?.stage || getStage(Math.max(0, Number(creature.growth?.ageDays) || 0));
  const influences = [primary, ...secondary];
  const structures = [];
  if (primary === "jellyfish" || primary === "anemone") structures.push("gelatinous bell");
  if (primary === "fungi") structures.push("mycelium crown");
  if (primary === "plants") structures.push("unfurling seed-pod leaves");
  if (stage !== "baby") {
    if (influences.includes("jellyfish") || influences.includes("anemone")) structures.push("radial tendril fringe");
    if (influences.includes("fungi")) structures.push("clustered spore caps");
    if (influences.includes("plants")) structures.push("veined botanical flanges");
  }
  if (stage === "adult") {
    if (secondary.length) structures.push("mature hybrid growth ring");
    if (influences.includes("fungi") && influences.includes("plants")) structures.push("mycelium-vein network");
    if (influences.includes("jellyfish") && influences.includes("plants")) structures.push("translucent leaf-frill membrane");
  }
  return { stage, primary, secondary, structures: unique(structures), unlockedCount: unique(structures).length };
}

/*
 * Produces a self-contained layered SVG illustration.
 * Insert the returned string into a dedicated preview container.
 */
export function renderCreature2D5D(creature, options = {}) {
  if (!creature?.appearance) {
    throw new Error("A valid companion is required to render its appearance.");
  }

  const appearance = creature.appearance;
  const identity = creature.biologicalIdentity || {};
  const primary = String(identity.primary || "").toLowerCase();
  const secondary = unique(identity.secondary || []).map(x => String(x).toLowerCase());
  const species = [primary, ...secondary];
  const appendageTypes = appearance.appendageTypes || [];
  const hasJelly = species.some(id => id.includes("jellyfish") || id.includes("anemone"));
  const hasFungi = species.some(id => id.includes("fung") || id.includes("mushroom")) || appendageTypes.includes("spore-caps") || !!appearance.freckles;
  const hasPlants = species.some(id => id.includes("plant") || id.includes("succulent")) || appendageTypes.includes("leaves") || !!appearance.leafVeins;
  const primaryIsJelly = primary.includes("jellyfish") || primary.includes("anemone");
  const primaryIsPlant = primary.includes("plant") || primary.includes("succulent");
  const primaryIsFungi = primary.includes("fung") || primary.includes("mushroom");
  // Derive the visible palette from inherited biology, not an old saved cosmetic preset.
  // This lets legacy Peach Blossom saves reveal their jellyfish/fungi/plant lineage
  // without changing the saved companion record.
  const biologicalPalette = createBiologicalPalette(species);
  const [light, mid, deep] = biologicalPalette.colors;
  const stage = creature.growth?.stage || "baby";
  const stageScale = stage === "baby" ? 0.82 : stage === "juvenile" ? 0.93 : 1;
  const name = safeText(creature.name || "Your Little Luxe");
  const id = "creature-" + safeText(creature.id || "preview").replace(/[^a-zA-Z0-9_-]/g, "");
  const appendages = [];
  const evolution = deriveBiologicalEvolution(creature);
  const count = Math.max(6, Math.min(10, Number(appearance.appendageCount) || 8));
  // Jellyfish tentacles begin at separate points along the bell rim.
  // This avoids the old overlapping pair that looked like two dangling legs.
  if (hasJelly && (primaryIsJelly || secondary.some(id => id.includes("jellyfish") || id.includes("anemone")))) {
    const positions = [91, 112, 132, 168, 188, 209, 101, 199, 122, 178].slice(0, count);
    positions.forEach((x, i) => {
      const center = (x - 150) / 59;
      const endX = x + center * (13 + (i % 3) * 5);
      const endY = 226 + (i % 3) * 5;
      const startY = 139 + Math.abs(center) * 7;
      const curveX = x + center * 15;
      appendages.push('<path d="M'+x+' '+startY+' C'+(x-7)+' 169, '+curveX+' 195, '+endX+' '+endY+'" fill="none" stroke="'+(i%2===0?mid:deep)+'" stroke-width="'+(i%3===0?5:3.5)+'" stroke-linecap="round" opacity=".88"><animate attributeName="d" dur="'+(2.5+(i%4)*.3)+'s" repeatCount="indefinite" values="M'+x+' '+startY+' C'+(x-7)+' 169, '+curveX+' 195, '+endX+' '+endY+';M'+x+' '+startY+' C'+(x+8)+' 170, '+(curveX-9)+' 195, '+(endX-5)+' '+(endY-3)+';M'+x+' '+startY+' C'+(x-7)+' 169, '+curveX+' 195, '+endX+' '+endY+'"/></path>');
    });
  }
  const botanicalAppendages = hasPlants
    ? '<g stroke="' + deep + '" stroke-width="2" stroke-linejoin="round"><path d="M91 143 Q62 147 58 178 Q83 181 101 153Z M209 143 Q238 147 242 178 Q217 181 199 153Z" fill="' + mid + '" fill-opacity=".84"/><path d="M94 148 Q78 161 65 174 M206 148 Q222 161 235 174" fill="none" stroke-width="2"/></g>'
    : "";
  // Keep the companion expressive, but let the biological silhouette lead.
  const eyes = appearance.eyeStyle === "spark"
    ? '<path d="M124 119 l2 3 3 1 -3 2 -2 3 -2 -3 -3 -2 3 -1z M174 119 l2 3 3 1 -3 2 -2 3 -2 -3 -3 -2 3 -1z" fill="#49394d" opacity=".82"/>'
    : '<ellipse cx="126" cy="121" rx="3.2" ry="4.8" fill="#49394d"/><ellipse cx="174" cy="121" rx="3.2" ry="4.8" fill="#49394d"/><circle cx="127" cy="119.5" r="1.1" fill="#fff"/><circle cx="175" cy="119.5" r="1.1" fill="#fff"/>';

  let body;
  const hasCoral = species.some(id => id.includes("coral"));
  const hasSponge = species.some(id => id.includes("sponge"));
  const hasShell = species.some(id => id.includes("oyster") || id.includes("mussel") || id.includes("clam"));
  const hasSquirt = species.some(id => id.includes("squirt"));
  const hasCrinoid = species.some(id => id.includes("lily"));
  /* The primary inherited species owns the silhouette. Secondary biology adds features, never overwrites the core body plan. */
  const biologicalBodyShape = primaryIsJelly ? "bell" : primaryIsPlant ? "pod" : primaryIsFungi ? "cluster" : primary.includes("coral") ? "coral" : primary.includes("sponge") ? "sponge" : (primary.includes("oyster") || primary.includes("mussel") || primary.includes("clam")) ? "shell" : primary.includes("squirt") ? "vase" : (primary.includes("lily") || primary.includes("crinoid")) ? "crinoid" : appearance.bodyShape;
  if (biologicalBodyShape === "coral") {
    body = '<g fill="none" stroke="' + deep + '" stroke-width="17" stroke-linecap="round"><path d="M150 185 L150 122 M150 151 Q116 135 106 103 M150 145 Q183 126 195 91 M128 140 Q109 119 112 92 M172 132 Q187 111 181 83"/></g><g fill="' + mid + '"><circle cx="106" cy="101" r="13"/><circle cx="195" cy="89" r="14"/><circle cx="112" cy="90" r="10"/><circle cx="181" cy="81" r="11"/></g>';
  } else if (biologicalBodyShape === "sponge") {
    body = '<path d="M105 180 Q91 153 102 111 Q107 69 150 65 Q193 69 198 111 Q209 153 195 180 Q150 204 105 180Z"/>';
  } else if (biologicalBodyShape === "shell") {
    body = '<path d="M65 167 Q73 75 150 54 Q227 75 235 167 Q204 202 150 203 Q96 202 65 167Z"/><path d="M150 58 L150 195 M117 69 Q106 128 106 184 M183 69 Q194 128 194 184 M91 91 Q83 142 91 178 M209 91 Q217 142 209 178" fill="none" stroke="' + deep + '" stroke-width="4" opacity=".55"/>';
  } else if (biologicalBodyShape === "vase") {
    body = '<path d="M126 55 Q132 88 112 111 Q91 145 111 181 Q150 204 189 181 Q209 145 188 111 Q168 88 174 55Z"/>';
  } else if (biologicalBodyShape === "crinoid") {
    body = '<path d="M150 113 Q132 143 139 184 L161 184 Q168 143 150 113Z"/>';
  } else if (biologicalBodyShape === "bell") {
    body = '<path d="M66 132 C65 91 82 57 112 43 C135 32 165 32 188 43 C218 57 235 91 234 132 C222 143 211 147 199 145 C186 158 174 160 162 151 C154 161 146 161 138 151 C126 160 114 158 101 145 C89 147 78 143 66 132Z"/>';
  } else if (biologicalBodyShape === "pod") {
    body = '<path d="M150 45 C205 70 218 120 190 166 C172 195 128 195 110 166 C82 120 95 70 150 45Z"/>';
  } else if (biologicalBodyShape === "cluster") {
    body = '<path d="M94 151 C67 130 81 91 112 93 C111 54 151 45 166 75 C202 54 225 93 203 119 C232 145 203 178 175 168 C150 196 112 181 111 163Z"/>';
  } else {
    body = '<path d="M150 48 C205 48 222 95 213 137 C205 177 179 190 150 190 C121 190 95 177 87 137 C78 95 95 48 150 48Z"/>';
  }

  const spots = (hasFungi || appearance.freckles)
    ? '<g fill="' + deep + '" opacity=".55"><circle cx="104" cy="103" r="4"/><circle cx="192" cy="94" r="3"/><circle cx="193" cy="151" r="4"/><circle cx="111" cy="154" r="2.5"/><circle cx="150" cy="76" r="2.5"/></g>'
    : "";
  const spongePores = hasSponge ? Array.from({length:18},(_,i)=>'<circle cx="'+(112+(i*29)%76)+'" cy="'+(91+(i*37)%78)+'" r="'+(2+i%3)+'" fill="'+deep+'" opacity=".55"/>').join("") : "";
  const shellRidges = hasShell ? '<path d="M150 60 Q118 112 91 178 M150 60 Q182 112 209 178" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>' : "";
  const specialAppendages = hasCrinoid ? '<g fill="none" stroke="'+mid+'" stroke-width="7" stroke-linecap="round"><path d="M145 116 Q95 87 82 45 M149 111 Q125 65 125 35 M155 111 Q175 63 177 35 M159 116 Q211 87 222 45"/></g>' : hasSquirt ? '<g fill="none" stroke="'+deep+'" stroke-width="8" stroke-linecap="round"><path d="M132 62 Q125 36 132 25 M168 62 Q175 36 168 25"/></g>' : "";

  const veins = (hasPlants || appearance.leafVeins)
    ? '<g fill="none" stroke="' + deep + '" stroke-opacity=".45" stroke-width="2"><path d="M150 70 Q132 112 139 168"/><path d="M147 112 Q119 101 108 88"/><path d="M145 132 Q177 108 193 91"/><path d="M141 151 Q119 146 105 133"/><path d="M151 145 Q178 143 195 128"/></g>'
    : "";

  const glow = appearance.glow
    ? '<ellipse cx="150" cy="119" rx="67" ry="67" fill="' + light + '" opacity=".22" filter="url(#' + id + '-blur)"><animate attributeName="opacity" values=".12;.32;.12" dur="3.2s" repeatCount="indefinite"/></ellipse>'
    : "";

  const caps = hasFungi
    // Short, rooted mushroom shelves embedded along the upper bell instead of floating above it.
    ? '<g stroke="' + deep + '" stroke-width="1.7" stroke-linejoin="round"><path d="M111 98 Q110 87 111 78 M189 98 Q190 87 189 78 M150 82 Q150 70 150 60" fill="none" stroke="#f3e5d5" stroke-width="6" stroke-linecap="round"/><path d="M94 79 Q111 57 128 79 Q111 88 94 79Z M172 79 Q189 57 206 79 Q189 88 172 79Z M136 61 Q150 42 164 61 Q150 69 136 61Z" fill="' + mid + '"/><path d="M100 78 Q111 70 122 78 M178 78 Q189 70 200 78 M141 60 Q150 54 159 60" fill="none" stroke="#fff" stroke-opacity=".82" stroke-width="2"/><path d="M111 97 Q150 87 189 97" fill="none" stroke="' + light + '" stroke-opacity=".6" stroke-width="2"/></g>'
    : "";

  const matureStructures = evolution.stage === "baby" ? "" :
    '<g fill="none" stroke="' + deep + '" stroke-opacity=".58" stroke-width="3" stroke-linecap="round">' +
    (evolution.secondary.includes("fungi") ? '<path d="M105 93 Q91 70 105 61 M195 93 Q209 70 195 61"/><circle cx="105" cy="59" r="4" fill="' + mid + '"/><circle cx="195" cy="59" r="4" fill="' + mid + '"/>' : "") +
    (evolution.secondary.includes("plants") ? '<path d="M91 119 Q65 103 70 82 Q91 91 91 119 M209 119 Q235 103 230 82 Q209 91 209 119" fill="' + mid + '" fill-opacity=".65"/>' : "") +
    (evolution.stage === "adult" && evolution.secondary.length ? '<path d="M99 174 Q150 202 201 174" stroke-width="5" stroke-dasharray="3 6"/>' : "") +
    '</g>';

  return '<div class="luxe-companion-card" style="text-align:center;max-width:340px;margin:auto;color:#594653">' +
    '<svg viewBox="0 0 300 260" role="img" aria-label="' + name + ', a ' + safeText(stage) + ' biological companion" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;overflow:visible">' +
    '<defs><linearGradient id="' + id + '-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + (appearance.translucent ? "#ffffff" : light) + '" stop-opacity="' + (appearance.translucent ? ".88" : "1") + '"/><stop offset="48%" stop-color="' + light + '"/><stop offset="100%" stop-color="' + deep + '"/></linearGradient>' +
    '<radialGradient id="' + id + '-shine" cx="30%" cy="22%" r="75%"><stop offset="0%" stop-color="#fff" stop-opacity=".9"/><stop offset="48%" stop-color="#fff" stop-opacity=".12"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<filter id="' + id + '-shadow" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="7"/></filter>' +
    '<filter id="' + id + '-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter></defs>' +
    '<ellipse cx="150" cy="221" rx="67" ry="12" fill="' + deep + '" opacity=".22" filter="url(#' + id + '-shadow)"/>' +
    '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="3.6s" repeatCount="indefinite"/>' +
    appendages.join("") + specialAppendages + matureStructures + glow +
    '<g transform="translate(150 125) scale(' + stageScale + ') translate(-150 -125)">' +
    '<g fill="url(#' + id + '-body)" stroke="' + deep + '" stroke-opacity=".32" stroke-width="2">' + body + '</g>' +
    '<path d="M96 133 C92 91 113 64 149 61 C184 59 207 82 207 119 C193 90 166 79 139 86 C119 91 106 108 96 133Z" fill="url(#' + id + '-shine)" opacity=".85"/>' +
    veins + spots + spongePores + shellRidges + botanicalAppendages + eyes +
    '<path class="companion-mouth" d="M143 148 Q150 154 157 148" fill="none" stroke="#8d6479" stroke-width="2.5" stroke-linecap="round"/>' +
    '<ellipse cx="109" cy="145" rx="8" ry="3.5" fill="#f49ab5" opacity=".2"/><ellipse cx="191" cy="145" rx="8" ry="3.5" fill="#f49ab5" opacity=".2"/>' +
    '</g>' + caps + '</g></svg>' +
    '<div style="font-family:Georgia,serif;font-size:20px;margin-top:4px">' + name + '</div>' +
    '<div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.72;margin-top:4px">' + safeText(stage) + ' • ' + safeText(biologicalPalette.name) + '</div>' +
    '<div style="font:10px Arial,sans-serif;opacity:.62;margin-top:5px">ID: ' + safeText(creature.individualId || creature.id || "unassigned") + '</div>' +
    '</div>';
}

/* Convenience helper for persistence in the caller's chosen storage. */
export function serializeCreature(creature) {
  return JSON.stringify(creature);
}

export function deserializeCreature(value) {
  const creature = typeof value === "string" ? JSON.parse(value) : value;
  if (!creature || ![1, 2].includes(creature.creatureVersion) || !creature.appearance || !creature.growth) {
    throw new Error("Saved companion data is invalid or from an unsupported version.");
  }
  // Legacy companions keep their existing ID; new records expose it as individualId too.
  if (!creature.individualId && creature.id) creature.individualId = creature.id;
  return creature;
}
