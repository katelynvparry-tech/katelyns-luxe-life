
import { getBiologicalInfluence, getReproductiveBlueprint } from "./biology-catalog.js";

/*
  KATELYN'S LUXE LIFE
  Science-Inspired Alien Egg Generator

  The biological influences determine the egg's:
  - Overall architecture
  - Shell structure
  - Surface patterns
  - Extensions
  - Movement and developmental clues
  - Environmental preferences

  The alien remains hidden until the user chooses to hatch it.
*/

const EGG_DURATION_HOURS = 1;
const HOUR_MS = 60 * 60 * 1000;

function hashString(value) {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function seededRandom(seed) {
  let state = hashString(String(seed));

  return function () {
    state += 0x6D2B79F5;

    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function choose(items, random) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return items[Math.floor(random() * items.length)];
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function getInfluence(id) {
  if (!id) return null;

  return getBiologicalInfluence(id) || null;
}

function getInfluenceIds(profile) {
  const primary = profile.primaryInfluence;

  const secondary = Array.isArray(profile.secondaryInfluences)
    ? profile.secondaryInfluences
    : [];

  return {
    primary,
    secondary: secondary.filter((id) => id && id !== primary)
  };
}

function getBiology(influence, section) {
  return influence?.[section] || {};
}

function getArray(influence, section, property) {
  const value = getBiology(influence, section)[property];
  return Array.isArray(value) ? value : [];
}

function collectSecondaryTraits(influences, section, property) {
  return unique(
    influences.flatMap((influence) =>
      getArray(influence, section, property)
    )
  );
}

/*
  Generates a hybrid egg.

  Primary influence:
  Determines the egg's main biological architecture.

  Secondary influences:
  Contribute compatible structures, textures, patterns,
  and developmental behaviors.
*/

export function generateEgg(profile, options = {}) {
  if (!profile?.primaryInfluence) {
    throw new Error("A primary biological influence is required.");
  }

  const ids = getInfluenceIds(profile);
  const primary = getInfluence(ids.primary);
  const secondary = ids.secondary
    .map(getInfluence)
    .filter(Boolean);

  if (!primary) {
    throw new Error(`Unknown primary influence: ${ids.primary}`);
  }

  const seed =
    options.seed ||
    profile.seed ||
    `${ids.primary}-${ids.secondary.join("-")}-luxe-egg`;

  const random = seededRandom(seed);
  const reproductiveBlueprint = getReproductiveBlueprint({
    primaryInfluence: ids.primary,
    secondaryInfluences: ids.secondary
  });

  // PRIMARY BIOLOGICAL ARCHITECTURE
  const baseShapes = getArray(primary, "architecture", "baseShapes");
  const primaryShells = getArray(primary, "architecture", "shellStructures");
  const primaryPatterns = getArray(primary, "architecture", "surfacePatterns");
  const primaryExtensions = getArray(primary, "architecture", "extensions");
  const primaryGrowth = getArray(primary, "architecture", "growthPatterns");

  // SECONDARY BIOLOGICAL CONTRIBUTIONS
  const secondaryShapes = collectSecondaryTraits(
    secondary,
    "architecture",
    "baseShapes"
  );

  const secondaryShells = collectSecondaryTraits(
    secondary,
    "architecture",
    "shellStructures"
  );

  const secondaryPatterns = collectSecondaryTraits(
    secondary,
    "architecture",
    "surfacePatterns"
  );

  const secondaryExtensions = collectSecondaryTraits(
    secondary,
    "architecture",
    "extensions"
  );

  const secondaryGrowth = collectSecondaryTraits(
    secondary,
    "architecture",
    "growthPatterns"
  );

  // The primary influence establishes the foundation.
  // Secondary influences modify the hybrid architecture.
  const shape = choose(baseShapes, random);
  const shellFoundation = choose(primaryShells, random);

  const shellStructures = unique([
    shellFoundation,
    choose(secondaryShells, random)
  ]);

  const surfacePatterns = unique([
    choose(primaryPatterns, random),
    choose(secondaryPatterns, random),
    choose(secondaryPatterns, random)
  ]);

  const extensions = unique([
    choose(primaryExtensions, random),
    choose(secondaryExtensions, random)
  ]);

  const growthPatterns = unique([
    choose(primaryGrowth, random),
    choose(secondaryGrowth, random)
  ]);

  // BIOLOGICAL BEHAVIOR
  const primaryBehavior = getBiology(primary, "eggBehavior");

  const secondaryMovement = collectSecondaryTraits(
    secondary,
    "eggBehavior",
    "movement"
  );

  const secondaryGlow = collectSecondaryTraits(
    secondary,
    "eggBehavior",
    "glow"
  );

  const secondaryClues = collectSecondaryTraits(
    secondary,
    "eggBehavior",
    "clues"
  );

  const movement = unique([
    choose(getArray(primary, "eggBehavior", "movement"), random),
    choose(secondaryMovement, random)
  ]);

  const glow = unique([
    choose(getArray(primary, "eggBehavior", "glow"), random),
    choose(secondaryGlow, random)
  ]);

  const developmentalClues = unique([
    choose(getArray(primary, "eggBehavior", "clues"), random),
    choose(secondaryClues, random)
  ]);

  // ENVIRONMENTAL INFLUENCES
  const environments = unique([
    ...(primary.traits?.environment || []),
    ...secondary.flatMap(
      (influence) => influence.traits?.environment || []
    )
  ]);

  const primaryTextures = primary.traits?.texture || [];
  const secondaryTextures = unique(
    secondary.flatMap((influence) => influence.traits?.texture || [])
  );

  const eggId = "egg-" + hashString(String(seed) + ":" + Date.now() + ":" + Math.random()).toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  const organismId = profile.organismId || profile.speciesId || profile.selectedOrganism?.id || null;
  const organismName = profile.organismName || profile.speciesName || profile.selectedOrganism?.name || null;
  const scientificName = profile.scientificName || profile.selectedOrganism?.scientificName || null;
  const planetId = profile.planetId || profile.homePlanetId || null;
  const parentIds = unique(profile.parentIds || profile.ancestry?.parentIds || []);

  const egg = {
    eggVersion: 4,
    id: eggId,
    eggId,
    seed,
    organismId,
    organismName,
    scientificName,
    planetId,
    parentIds,

    biologicalIdentity: {
      primary: ids.primary,
      secondary: ids.secondary,
      organismId,
      organismName,
      scientificName,
      planetId,
      parentIds,
      primaryName: primary.name || ids.primary,
      secondaryNames: secondary.map(
        (influence) => influence.name || influence.id
      ),
      reproductiveForm: reproductiveBlueprint.reproductiveForm,
      reproductiveFormLabel: reproductiveBlueprint.formLabel,
      isHybrid: reproductiveBlueprint.isHybrid,
      inheritedReproductiveForms: reproductiveBlueprint.inheritedForms
    },

    reproductiveBlueprint,

    shell: {
      architecture: {
        baseShape: shape,
        reproductiveForm: reproductiveBlueprint.reproductiveForm,
        reproductiveStructure: reproductiveBlueprint.structure,
        protectiveLayers: reproductiveBlueprint.protection,
        developmentalModes: reproductiveBlueprint.development,
        foundation: shellFoundation,
        hybridStructures: shellStructures,
        extensions,
        growthPatterns
      },

      patterns: surfacePatterns,

      textures: unique([
        choose(primaryTextures, random),
        choose(secondaryTextures, random)
      ])
    },

    behavior: {
      movement,
      glow,
      pulse: movement.some((item) =>
        String(item).toLowerCase().includes("puls")
      ),
      drifting: movement.some((item) =>
        String(item).toLowerCase().includes("drift")
      ),
      developmentalClues
    },

    environment: {
      influences: environments
    },

    development: {
      progress: 0,
      durationHours: EGG_DURATION_HOURS,
      startedAt: null,
      hatchedAt: null,
      readyToHatch: false
    },

    revealRules: {
      alienVisible: false,
      silhouetteVisible: false,
      bodyVisible: false,
      revealOnlyWhenUserHatches: true
    },

    createdAt: new Date().toISOString()
  };

  return egg;
}

/*
  Starts the real-world seven-day development clock.
  Calling this again does not restart an existing egg.
*/

export function startEggDevelopment(egg, startedAt = new Date()) {
  if (!egg?.development) {
    throw new Error("A valid egg is required.");
  }

  if (egg.development.startedAt) {
    return egg;
  }

  return {
    ...egg,
    development: {
      ...egg.development,
      startedAt: new Date(startedAt).toISOString()
    }
  };
}

/*
  Calculates progress using elapsed real-world time.
  It does not hatch the alien automatically.
*/

export function calculateEggProgress(egg, now = new Date()) {
  const startedAt = egg?.development?.startedAt;

  if (!startedAt) return 0;

  const elapsed = Math.max(
    0,
    new Date(now).getTime() - new Date(startedAt).getTime()
  );

  const duration = EGG_DURATION_HOURS * HOUR_MS;

  return Math.min(100, Math.floor((elapsed / duration) * 100));
}

/*
  Refreshes the egg's development progress.
  The user must still choose to hatch it.
*/

export function refreshEggDevelopment(egg, now = new Date()) {
  const progress = calculateEggProgress(egg, now);

  return updateEggDevelopment(egg, progress);
}

/*
  Numeric progress is retained for compatibility with
  the original test file.
*/

export function updateEggDevelopment(egg, progress) {
  if (!egg?.development) {
    throw new Error("A valid egg is required.");
  }

  const safeProgress = Math.max(
    0,
    Math.min(100, Number(progress) || 0)
  );

  return {
    ...egg,

    development: {
      ...egg.development,
      progress: safeProgress,
      readyToHatch: safeProgress >= 100
    },

    // Never reveal the creature during egg development.
    revealRules: {
      ...egg.revealRules,
      alienVisible: false,
      silhouetteVisible: false,
      bodyVisible: false,
      revealOnlyWhenUserHatches: true
    }
  };
}

/*
  Explicit user-initiated hatching.
  This only marks the egg as hatched.
  The actual creature generator will be a separate module.
*/

export function hatchEgg(egg, now = new Date()) {
  if (!egg?.development?.readyToHatch) {
    throw new Error("The egg is not ready to hatch yet.");
  }

  return {
    ...egg,

    development: {
      ...egg.development,
      hatchedAt: new Date(now).toISOString()
    },

    revealRules: {
      ...egg.revealRules,
      revealOnlyWhenUserHatches: false
    }
  };
}


