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


const SPECIES_ANATOMY = {
"venus-flytrap":["flytrap","trap"],"pitcher-plant":["pitcher","pitcher"],"sundew":["sundew","dew"],"cobra-lily":["cobra","hood"],
"beadlet-anemone":["anemone-column","beads"],"bubble-tip-anemone":["anemone-disc","bubbles"],"plumose-anemone":["anemone-plume","plume"],"giant-green-anemone":["anemone-radial","radial"],"corkscrew-anemone":["anemone-spiral","spiral"],
"veiled-lady":["veil-mushroom","veil"],"bleeding-tooth-fungus":["toothed-fungus","drops"],"blue-pinkgill":["gilled-mushroom","gills"],"lions-mane":["mane-fungus","mane"],"birds-nest-fungus":["nest-fungus","nest"],
"senecio":["pearl-succulent","pearls"],"faucaria":["jaw-succulent","jaws"],"showy-stonecrop":["succulent-rosette","rosette"],"adromischus":["leaf-succulent","speckles"],"conophytum":["stone-succulent","stone"],
"harp-sponge":["sponge-branch","harp"],"azure-vase-sponge":["sponge-vase","pores"],"stinging-sponge":["spiked-sponge","spikes"],"golf-ball-sponge":["sponge-orb","dimples"],
"grooved-brain-coral":["brain-coral","maze"],"table-coral":["table-coral","table"],"pulsing-xenia":["pulsing-coral","pulses"],"sea-pen":["sea-pen","feathers"],"sun-coral":["polyp-coral","polyps"],
"olympia-oyster":["fan-shell","shell-ridges"],"blue-mud-oyster":["layered-shell","layers"],"suminoe-oyster":["ringed-shell","growth-rings"]
};
function renderSpeciesStructures(speciesId, light, mid, deep) {
 const form = SPECIES_ANATOMY[speciesId]?.[1];
 const line = deep, fill = mid;
 if (!form) return "";
 const dots = (n, color) => Array.from({length:n},(_,i)=>'<circle cx="'+(105+(i*23)%90)+'" cy="'+(78+(i*31)%100)+'" r="'+(2+i%3)+'" fill="'+color+'"/>').join("");
 const rays = (n, color) => Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n,x=150+Math.cos(a)*70,y=120+Math.sin(a)*48;return '<path d="M150 135 Q'+(150+Math.cos(a)*42)+' '+(120+Math.sin(a)*28)+' '+x+' '+y+'" fill="none" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/>';}).join("");
 const structures = {
 trap:'<path d="M150 145 Q101 126 92 77 Q132 68 150 113 Q168 68 208 77 Q199 126 150 145Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M101 82 l10 14 8 -16 9 15 8 -16 8 17 M199 82 l-10 14 -8 -16 -9 15 -8 -16 -8 17" fill="none" stroke="#fff4d9" stroke-width="3"/>',
 pitcher:'<path d="M119 100 Q150 75 181 100 L174 183 Q150 205 126 183Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M112 99 Q150 77 188 99 L179 113 Q150 100 121 113Z" fill="'+light+'" stroke="'+line+'" stroke-width="3"/>',
 dew:Array.from({length:12},(_,i)=>{const x=94+i*10,y=75+(i%3)*9;return '<path d="M150 170 Q'+(x-10)+' 118 '+x+' '+y+'" fill="none" stroke="'+line+'" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+light+'"/>';}).join(""),
 hood:'<path d="M150 183 Q106 142 117 89 Q126 48 164 43 Q199 64 189 110 Q171 91 165 117Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M162 49 Q183 60 177 91 Q193 77 202 92 Q202 57 162 49Z" fill="'+light+'"/>',
 beads:rays(12,light).replace(/stroke-width="4"/g,'stroke-width="8"'),
 bubbles:rays(9,light)+'<g fill="'+light+'"><circle cx="101" cy="58" r="8"/><circle cx="128" cy="48" r="9"/><circle cx="174" cy="48" r="9"/><circle cx="201" cy="58" r="8"/></g>',
 plume:rays(16,light),
 radial:rays(14,light),
 spiral:Array.from({length:8},(_,i)=>'<path d="M'+(99+i*14)+' 150 q-17 -17 0 -34 q17 -17 0 -34" fill="none" stroke="'+light+'" stroke-width="5"/>').join(""),
 veil:'<path d="M150 65 Q130 40 116 63 Q130 79 150 69 Q170 79 184 63 Q170 40 150 65Z" fill="'+fill+'" stroke="'+line+'" stroke-width="2"/><path d="M150 70 L150 120 M150 88 Q112 120 112 181 M150 88 Q188 120 188 181 M112 181 Q150 197 188 181 M120 105 L180 178 M180 105 L120 178" fill="none" stroke="'+light+'" stroke-width="3"/>',
 drops:'<path d="M94 120 Q150 57 206 120 Q190 156 150 156 Q110 156 94 120Z" fill="'+light+'" stroke="'+line+'" stroke-width="2"/>'+[112,132,150,170,190].map(x=>'<path d="M'+x+' 130 q-6 12 0 18 q6 -6 0 -18Z" fill="#b83d58"/>').join(""),
 gills:Array.from({length:9},(_,i)=>'<path d="M150 140 Q'+(105+i*11)+' 160 '+(105+i*11)+' 185" fill="none" stroke="'+light+'" stroke-width="3"/>').join(""),
 mane:Array.from({length:18},(_,i)=>{const x=88+i*7.3;return '<path d="M'+x+' 78 Q'+(x-8)+' 128 '+x+' 195" fill="none" stroke="'+light+'" stroke-width="5" stroke-linecap="round"/>';}).join(""),
 nest:'<path d="M101 112 Q150 88 199 112 L188 172 Q150 194 112 172Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/>'+[126,144,162,180].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(133+i%2*7)+'" rx="7" ry="10" fill="'+light+'"/>').join(""),
 pearls:Array.from({length:10},(_,i)=>{const x=105+i*10,y=72+(i%3)*12;return '<path d="M150 130 Q'+x+' 110 '+x+' '+y+'" fill="none" stroke="'+line+'" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+light+'" stroke="'+line+'"/> ';}).join(""),
 jaws:'<path d="M150 160 Q86 130 105 78 Q144 78 150 122 Q156 78 195 78 Q214 130 150 160Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M111 88 l10 10 10 -12 10 12 9 -10 M189 88 l-10 10 -10 -12 -10 12 -9 -10" fill="none" stroke="'+light+'" stroke-width="4"/>',
 rosette:rays(12,light),
 speckles:dots(24,deep),
 stone:'<path d="M111 157 Q101 91 132 70 Q150 58 168 70 Q199 91 189 157 Q150 185 111 157Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M150 73 L150 155" stroke="'+light+'" stroke-width="3"/>',
 harp:'<path d="M150 185 L150 68 M150 80 Q105 48 96 108 M150 80 Q195 48 204 108 M105 108 L105 165 M195 108 L195 165" fill="none" stroke="'+mid+'" stroke-width="9" stroke-linecap="round"/><path d="M105 165 Q150 192 195 165" fill="none" stroke="'+light+'" stroke-width="4"/>',
 pores:dots(30,deep),
 spikes:rays(12,light),
 dimples:dots(36,deep),
 maze:'<path d="M96 104 Q115 72 133 104 T170 104 T204 104 M91 128 Q110 96 129 128 T166 128 T204 128 M101 153 Q120 121 139 153 T176 153 T199 153" fill="none" stroke="'+light+'" stroke-width="5" stroke-linecap="round"/>',
 table:'<path d="M150 180 L150 103 M150 130 L110 94 M150 130 L190 94 M110 94 L91 76 M110 94 L115 69 M190 94 L181 69 M190 94 L210 76" fill="none" stroke="'+mid+'" stroke-width="9" stroke-linecap="round"/><path d="M78 76 Q150 48 222 76 Q150 96 78 76Z" fill="'+light+'" stroke="'+line+'" stroke-width="2"/>',
 pulses:rays(8,light),
 feathers:'<path d="M150 190 Q132 130 150 48 Q168 130 150 190Z" fill="'+fill+'" stroke="'+line+'" stroke-width="2"/>'+rays(12,light),
 polyps:rays(10,light),
 "shell-ridges":'<path d="M82 153 Q91 80 151 65 Q210 80 218 153 Q173 194 119 180Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/>'+rays(9,light),
 layers:'<path d="M83 155 Q101 90 150 75 Q199 90 217 155 Q174 183 126 181Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M93 157 Q150 173 207 157 M105 137 Q150 154 195 137 M117 116 Q150 132 183 116" fill="none" stroke="'+light+'" stroke-width="4"/>',
 "growth-rings":'<path d="M77 158 Q89 87 151 58 Q220 83 223 158 Q175 190 119 184Z" fill="'+fill+'" stroke="'+line+'" stroke-width="3"/><path d="M90 150 Q150 169 210 150 M102 128 Q150 145 198 128 M115 105 Q150 122 185 105" fill="none" stroke="'+light+'" stroke-width="4"/>'
 };
 return '<g>'+(structures[form]||"")+'</g>';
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

  const speciesIdForAppearance = String(egg.organismId || egg.speciesId || egg.biologicalIdentity?.organismId || egg.biologicalIdentity?.speciesId || '');
  const speciesProfile = SPECIES_ANATOMY[speciesIdForAppearance] || null;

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
      bodyShape: speciesProfile?.[0] || bodyShape,
      speciesForm: speciesProfile?.[1] || null,
      eyeVisibility: false,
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
  const speciesId = String(identity.speciesId || "");
  const speciesProfile = SPECIES_ANATOMY[speciesId] || null;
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
  // Stage proportions change the silhouette in both width and height.
  const stageScale = stage === "baby" ? "0.78 0.82" : stage === "juvenile" ? "0.91 0.98" : "1.04 1.06";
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
  // Keep Lumi and the other companions expressive; biological details remain species-led.
  const nonFacialBiology = primaryIsPlant || primaryIsFungi || species.some(id => id.includes("sponge") || id.includes("coral") || id.includes("oyster") || id.includes("mussel") || id.includes("clam"));
  const eyes = nonFacialBiology ? "" : appearance.eyeStyle === "spark"
    ? '<path d="M124 119 l2 3 3 1 -3 2 -2 3 -2 -3 -3 -2 3 -1z M174 119 l2 3 3 1 -3 2 -2 3 -2 -3 -3 -2 3 -1z" fill="#49394d" opacity=".9"/>'
    : stage === "baby"
      ? '<ellipse cx="126" cy="121" rx="6.2" ry="7.4" fill="#49394d"/><ellipse cx="174" cy="121" rx="6.2" ry="7.4" fill="#49394d"/><circle cx="128" cy="118.5" r="2" fill="#fff"/><circle cx="176" cy="118.5" r="2" fill="#fff"/>'
      : stage === "juvenile"
        ? '<ellipse cx="126" cy="121" rx="4.8" ry="5.8" fill="#49394d"/><ellipse cx="174" cy="121" rx="4.8" ry="5.8" fill="#49394d"/><circle cx="127.4" cy="119.5" r="1.5" fill="#fff"/><circle cx="175.4" cy="119.5" r="1.5" fill="#fff"/>'
        : '<path d="M119 120 Q126 113 133 120 Q126 126 119 120Z M167 120 Q174 113 181 120 Q174 126 167 120Z" fill="#49394d"/><circle cx="127" cy="119" r="1.5" fill="#fff"/><circle cx="175" cy="119" r="1.5" fill="#fff"/>';
  const mouth = nonFacialBiology ? "" : '<path d="M142 148 Q150 155 158 148" fill="none" stroke="#704e66" stroke-width="2.7" stroke-linecap="round"/>';

  let body;
  const hasCoral = species.some(id => id.includes("coral"));
  const hasSponge = species.some(id => id.includes("sponge"));
  const hasShell = species.some(id => id.includes("oyster") || id.includes("mussel") || id.includes("clam"));
  const hasSquirt = species.some(id => id.includes("squirt"));
  const hasCrinoid = species.some(id => id.includes("lily"));
  /* The primary inherited species owns the silhouette. Secondary biology adds features, never overwrites the core body plan. */
  const biologicalBodyShape = speciesProfile?.[0] || (primaryIsJelly ? "bell" : primaryIsPlant ? "pod" : primaryIsFungi ? "cluster" : primary.includes("coral") ? "coral" : primary.includes("sponge") ? "sponge" : (primary.includes("oyster") || primary.includes("mussel") || primary.includes("clam")) ? "shell" : primary.includes("squirt") ? "vase" : (primary.includes("lily") || primary.includes("crinoid")) ? "crinoid" : appearance.bodyShape);
  if (biologicalBodyShape === "coral" || biologicalBodyShape === "brain-coral") {
    body = '<g fill="none" stroke="' + deep + '" stroke-width="17" stroke-linecap="round"><path d="M150 185 L150 122 M150 151 Q116 135 106 103 M150 145 Q183 126 195 91 M128 140 Q109 119 112 92 M172 132 Q187 111 181 83"/></g><g fill="' + mid + '"><circle cx="106" cy="101" r="13"/><circle cx="195" cy="89" r="14"/><circle cx="112" cy="90" r="10"/><circle cx="181" cy="81" r="11"/></g>';
  } else if (biologicalBodyShape === "table-coral") {
    body = '<path d="M143 185 L143 117 Q120 102 105 91 M157 185 L157 117 Q180 102 195 91" fill="none" stroke="' + deep + '" stroke-width="13" stroke-linecap="round"/><path d="M72 91 Q150 53 228 91 Q150 119 72 91Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="3"/>';
  } else if (biologicalBodyShape === "pulsing-coral" || biologicalBodyShape === "polyp-coral") {
    body = '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="3">' + Array.from({length:7},(_,i)=>'<circle cx="' + (82+i*22) + '" cy="' + (135+(i%2)*14) + '" r="' + (16+(i%3)*3) + '"/>').join("") + '</g>';
  } else if (biologicalBodyShape === "sea-pen") {
    body = '<path d="M150 207 Q125 145 150 43 Q175 145 150 207Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="3"/><path d="M150 68 Q110 90 104 112 M150 92 Q190 111 196 132 M150 118 Q111 138 107 160 M150 145 Q188 164 192 181" fill="none" stroke="' + light + '" stroke-width="7" stroke-linecap="round"/>';
  } else if (biologicalBodyShape === "sponge-vase") {
    body = '<path d="M121 205 Q98 175 111 123 Q116 92 131 69 L169 69 Q184 92 189 123 Q202 175 179 205Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><ellipse cx="150" cy="72" rx="20" ry="8" fill="#f8ffff" stroke="' + deep + '" stroke-width="3"/>';
  } else if (biologicalBodyShape === "sponge-branch") {
    body = '<path d="M150 202 L150 115 M150 150 Q112 133 101 87 M150 164 Q188 143 203 96 M122 136 Q106 113 116 77 M178 136 Q194 113 184 77" fill="none" stroke="' + mid + '" stroke-width="18" stroke-linecap="round"/>';
  } else if (biologicalBodyShape === "spiked-sponge") {
    body = '<path d="M150 203 Q88 190 94 128 Q100 66 150 61 Q200 66 206 128 Q212 190 150 203Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="3"/><g stroke="' + deep + '" stroke-width="5" stroke-linecap="round">' + Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return '<path d="M' +(150+Math.cos(a)*54)+' '+(132+Math.sin(a)*56)+' l'+(Math.cos(a)*19)+' '+(Math.sin(a)*19)+'"/>';}).join("") + '</g>';
  } else if (biologicalBodyShape === "sponge-orb") {
    body = '<circle cx="150" cy="132" r="70" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/>';
  } else if (biologicalBodyShape === "flytrap") {
    body = '<path d="M150 204 Q143 157 150 126" fill="none" stroke="' + deep + '" stroke-width="13" stroke-linecap="round"/><path d="M150 132 Q91 118 87 62 Q133 56 150 112 Q167 56 213 62 Q209 118 150 132Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/>';
  } else if (biologicalBodyShape === "pitcher") {
    body = '<path d="M119 83 Q150 55 181 83 L175 190 Q150 214 125 190Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><path d="M108 82 Q150 57 192 82 Q182 101 150 96 Q118 101 108 82Z" fill="' + light + '" stroke="' + deep + '" stroke-width="4"/>';
  } else if (biologicalBodyShape === "cobra") {
    body = '<path d="M150 207 Q130 164 145 123 Q113 98 121 59 Q150 29 179 59 Q187 98 155 123 Q170 164 150 207Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><path d="M121 78 Q150 45 179 78" fill="none" stroke="' + light + '" stroke-width="8"/>';
  } else if (biologicalBodyShape === "sundew") {
    body = '<path d="M150 179 Q91 194 73 147 Q108 143 150 165 Q192 143 227 147 Q209 194 150 179Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="3"/><path d="M150 170 Q150 110 150 75" stroke="' + deep + '" stroke-width="7" fill="none"/>';
  } else if (biologicalBodyShape.startsWith("anemone-")) {
    const crown = biologicalBodyShape === "anemone-column" ? "M105 142 Q105 91 150 91 Q195 91 195 142" : "M83 137 Q95 83 150 83 Q205 83 217 137";
    body = '<path d="M116 206 Q101 170 111 135 L189 135 Q199 170 184 206Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><path d="' + crown + '" fill="' + light + '" stroke="' + deep + '" stroke-width="4"/>';
  } else if (biologicalBodyShape === "veil-mushroom" || biologicalBodyShape === "toothed-fungus" || biologicalBodyShape === "gilled-mushroom" || biologicalBodyShape === "mane-fungus" || biologicalBodyShape === "nest-fungus") {
    const cap = biologicalBodyShape === "mane-fungus" ? "M72 125 Q91 40 150 68 Q209 40 228 125 Q150 153 72 125Z" : biologicalBodyShape === "nest-fungus" ? "M91 139 Q99 83 150 91 Q201 83 209 139 Q150 164 91 139Z" : "M78 126 Q88 48 150 58 Q212 48 222 126 Q150 151 78 126Z";
    body = '<path d="M137 124 Q127 169 128 205 L172 205 Q173 169 163 124Z" fill="' + light + '" stroke="' + deep + '" stroke-width="3"/><path d="' + cap + '" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/>';
  } else if (biologicalBodyShape === "succulent-rosette" || biologicalBodyShape === "jaw-succulent" || biologicalBodyShape === "leaf-succulent") {
    body = '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="3">' + Array.from({length:9},(_,i)=>{const a=i*Math.PI*2/9,x=150+Math.cos(a)*28,y=145+Math.sin(a)*20;return '<path d="M150 151 Q'+(x+Math.cos(a)*38)+' '+(y+Math.sin(a)*38)+' '+(x+Math.cos(a)*15)+' '+(y+Math.sin(a)*14)+' Q150 165 150 151Z"/>';}).join("") + '<ellipse cx="150" cy="145" rx="27" ry="24"/></g>';
  } else if (biologicalBodyShape === "pearl-succulent") {
    body = '<path d="M150 190 Q140 137 112 99 M150 190 Q160 137 188 99 M150 190 L150 83" fill="none" stroke="' + deep + '" stroke-width="6"/><g fill="' + mid + '" stroke="' + deep + '" stroke-width="2">' + [[112,99],[188,99],[150,83],[130,137],[170,137]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="16"/>').join("") + '</g>';
  } else if (biologicalBodyShape === "stone-succulent") {
    body = '<path d="M93 166 Q88 99 128 76 Q150 63 172 76 Q212 99 207 166 Q150 199 93 166Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><path d="M150 75 L150 169" stroke="' + light + '" stroke-width="5"/>';
  } else if (biologicalBodyShape === "layered-shell" || biologicalBodyShape === "ringed-shell" || biologicalBodyShape === "fan-shell") {
    body = '<path d="M66 173 Q76 73 150 49 Q224 73 234 173 Q193 208 150 202 Q107 208 66 173Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="4"/><g fill="none" stroke="' + light + '" stroke-width="4" opacity=".8">' + Array.from({length:8},(_,i)=>'<path d="M150 57 Q'+(89+i*17)+' 123 '+(83+i*19)+' 177"/>').join("") + '</g>';
  } else if (biologicalBodyShape === "coral") {
    body = '<g fill="none" stroke="' + deep + '" stroke-width="17" stroke-linecap="round"><path d="M150 185 L150 122 M150 151 Q116 135 106 103 M150 145 Q183 126 195 91 M128 140 Q109 119 112 92 M172 132 Q187 111 181 83"/></g>';
  } else if (biologicalBodyShape === "sponge") {
    body = '<path d="M105 180 Q91 153 102 111 Q107 69 150 65 Q193 69 198 111 Q209 153 195 180 Q150 204 105 180Z"/>';
  } else if (biologicalBodyShape === "shell") {
    body = '<path d="M65 167 Q73 75 150 54 Q227 75 235 167 Q204 202 150 203 Q96 202 65 167Z"/>';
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

  // Life stages change anatomy, not just overall scale. These structures are stage-specific
  // and remain layered around the creature's inherited body shape.
  // Development is species-led: each biological body plan grows its own structures.
  // Avoid universal leaf/fan decorations that make unrelated species look alike.
  let stageMorphology = "";
  if (primaryIsJelly) {
    stageMorphology = stage === "baby"
      ? '<path d="M105 137 Q150 153 195 137" fill="none" stroke="' + light + '" stroke-width="5" stroke-linecap="round"/>'
      : stage === "juvenile"
        ? '<g fill="none" stroke="' + mid + '" stroke-width="4" stroke-linecap="round"><path d="M91 132 Q105 150 119 135 M119 139 Q135 158 150 139 M150 139 Q165 158 181 139 M181 135 Q195 150 209 132"/></g>'
        : '<g fill="none" stroke="' + deep + '" stroke-opacity=".7" stroke-width="3"><path d="M79 128 Q94 157 112 141 Q130 166 150 143 Q170 166 188 141 Q206 157 221 128"/><path d="M105 91 Q150 111 195 91" stroke="' + light + '" stroke-width="5"/></g>';
  } else if (primaryIsPlant) {
    stageMorphology = stage === "baby"
      ? '<path d="M150 76 Q132 58 137 43 Q153 48 150 76Z" fill="' + mid + '" stroke="' + deep + '" stroke-width="2"/>'
      : stage === "juvenile"
        ? '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="2.5"><path d="M145 113 Q105 103 99 72 Q132 72 145 113Z"/><path d="M155 113 Q195 103 201 72 Q168 72 155 113Z"/><path d="M150 82 Q132 59 150 37 Q168 59 150 82Z"/></g>'
        : '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="3"><path d="M145 126 Q83 117 79 69 Q128 72 145 126Z"/><path d="M155 126 Q217 117 221 69 Q172 72 155 126Z"/><path d="M146 94 Q112 56 139 24 Q163 50 146 94Z"/><path d="M154 94 Q188 56 161 24 Q137 50 154 94Z"/><path d="M150 115 L150 53" fill="none" stroke="' + light + '" stroke-width="4"/></g>';
  } else if (primaryIsFungi) {
    stageMorphology = stage === "baby"
      ? '<path d="M135 78 Q150 60 165 78" fill="none" stroke="' + mid + '" stroke-width="5" stroke-linecap="round"/>'
      : stage === "juvenile"
        ? '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="2"><path d="M103 82 Q111 48 139 65 Q150 76 150 87Z"/><path d="M150 87 Q150 76 161 65 Q189 48 197 82Z"/></g>'
        : '<g fill="' + mid + '" stroke="' + deep + '" stroke-width="2.8"><path d="M80 88 Q88 39 125 58 Q145 67 150 91Z"/><path d="M150 91 Q155 67 175 58 Q212 39 220 88Z"/><path d="M126 62 Q150 17 174 62 Q150 78 126 62Z"/></g>';
  } else if (hasShell) {
    stageMorphology = stage === "baby" ? ""
      : stage === "juvenile"
        ? '<path d="M91 158 Q150 190 209 158" fill="none" stroke="' + light + '" stroke-width="4"/>'
        : '<g fill="none" stroke="' + light + '" stroke-width="4" stroke-linecap="round"><path d="M92 155 Q108 178 124 183 M208 155 Q192 178 176 183 M150 166 L150 194"/></g>';
  } else if (hasCoral) {
    stageMorphology = stage === "baby" ? ""
      : stage === "juvenile"
        ? '<path d="M150 128 L150 75 M150 99 L127 81 M150 110 L174 87" fill="none" stroke="' + mid + '" stroke-width="7" stroke-linecap="round"/>'
        : '<path d="M150 145 L150 54 M150 105 L112 68 M150 91 L190 57 M130 120 L103 103 M170 116 L204 94" fill="none" stroke="' + mid + '" stroke-width="9" stroke-linecap="round"/>';
  } else if (hasSponge) {
    stageMorphology = stage === "baby" ? ""
      : stage === "juvenile"
        ? '<g fill="' + deep + '" opacity=".45"><circle cx="91" cy="110" r="5"/><circle cx="209" cy="110" r="5"/><circle cx="150" cy="82" r="5"/></g>'
        : '<g fill="' + deep + '" opacity=".58"><circle cx="82" cy="118" r="7"/><circle cx="218" cy="118" r="7"/><circle cx="112" cy="73" r="6"/><circle cx="188" cy="73" r="6"/><circle cx="150" cy="57" r="7"/></g>';
  } else {
    stageMorphology = stage === "baby" ? ""
      : stage === "juvenile"
        ? '<path d="M112 174 Q150 187 188 174" fill="none" stroke="' + light + '" stroke-width="3"/>'
        : '<g fill="none" stroke="' + light + '" stroke-width="4"><path d="M105 166 Q150 193 195 166"/><path d="M124 80 Q150 68 176 80"/></g>';
  }

  const speciesStructures = renderSpeciesStructures(String(identity.speciesId || ""), light, mid, deep);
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
    stageMorphology +
    '<path d="M96 133 C92 91 113 64 149 61 C184 59 207 82 207 119 C193 90 166 79 139 86 C119 91 106 108 96 133Z" fill="url(#' + id + '-shine)" opacity=".85"/>' +
    veins + spots + spongePores + shellRidges + botanicalAppendages + speciesStructures + eyes + mouth +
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
