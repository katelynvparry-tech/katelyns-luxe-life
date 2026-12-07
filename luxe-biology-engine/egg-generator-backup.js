
/*
==================================================
 KATELYN'S LUXE LIFE
 BIOLOGICAL EGG GENERATOR
 Version 1
==================================================
Creates an egg from the character's biological
influences. The alien remains hidden inside.
*/

function unique(values) {
    return [...new Set(values)];
}

function seededNumber(seed, text) {
    const input = `${seed}:${text}`;
    let hash = 2166136261;

    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0) / 4294967296;
}

function choose(values, seed, label) {
    if (!values || values.length === 0) return null;

    const index = Math.floor(
        seededNumber(seed, label) * values.length
    );

    return values[index];
}

/* Generate the egg from its biological profile */
export function generateEgg(profile) {
    if (!profile || !profile.influenceHierarchy) {
        throw new Error("A valid biological profile is required.");
    }

    const seed = profile.seed || "luxe-egg";

    const primary = profile.primaryInfluence.id;
    const influences = profile.influenceHierarchy;

    const allVisualTraits = profile.traitSources.visual || [];
    const allTextures = profile.traitSources.texture || [];
    const allMovements = profile.traitSources.movement || [];
    const allEnvironments = profile.traitSources.environment || [];

    const primaryVisual = allVisualTraits.filter(
        trait => trait.role === "primary"
    );

    const secondaryVisual = allVisualTraits.filter(
        trait => trait.role === "secondary"
    );

    const primaryTexture = allTextures.filter(
        trait => trait.role === "primary"
    );

    const secondaryTexture = allTextures.filter(
        trait => trait.role === "secondary"
    );

    const primaryMovement = allMovements.filter(
        trait => trait.role === "primary"
    );

    const secondaryMovement = allMovements.filter(
        trait => trait.role === "secondary"
    );

    const primaryEnvironment = allEnvironments.filter(
        trait => trait.role === "primary"
    );

    const secondaryEnvironment = allEnvironments.filter(
        trait => trait.role === "secondary"
    );

    /* The primary influence determines the shell foundation */
    const shellFoundation = choose(
        primaryVisual.map(item => item.value),
        seed,
        "shell-foundation"
    );

    /* Secondary influences add supporting patterns */
    const shellPatterns = unique(
        secondaryVisual.map(item => item.value)
    );

    const primarySurface = choose(
        primaryTexture.map(item => item.value),
        seed,
        "primary-surface"
    );

    const secondarySurfaces = unique(
        secondaryTexture.map(item => item.value)
    );

    /* Generate subtle egg movement */
    const movement = [
        choose(
            primaryMovement.map(item => item.value),
            seed,
            "primary-movement"
        ),
        choose(
            secondaryMovement.map(item => item.value),
            seed,
            "secondary-movement"
        )
    ].filter(Boolean);

    /* Environmental clues */
    const environment = unique([
        ...primaryEnvironment.map(item => item.value),
        ...secondaryEnvironment.map(item => item.value)
    ]);

    /* Determine a stable visual glow level */
    const glowRoll = seededNumber(seed, "glow-level");

    const glowLevel = glowRoll < 0.33
        ? "soft"
        : glowRoll < 0.66
            ? "medium"
            : "bright";

    return {
        eggVersion: 1,
        seed,

        biologicalIdentity: {
            primary,
            influences: influences.map(item => ({
                id: item.id,
                role: item.role,
                percentage: item.percentage
            }))
        },

        shell: {
            foundation: shellFoundation,
            patterns: shellPatterns,
            primarySurface,
            secondarySurfaces
        },

        behavior: {
            movement,
            glowLevel,
            pulse: movement.includes("pulsing"),
            drifting: movement.includes("drifting"),
            growthClues: movement.filter(item =>
                ["slow growth", "expanding", "growing", "unfurling"]
                    .includes(item)
            )
        },

        environment,

        development: {
            progress: 0,
            durationDays: 7,
            startedAt: null,
            hatchedAt: null,
            readyToHatch: false
        },

        revealRules: {
            alienVisible: false,
            silhouetteVisible: false,
            revealOnlyWhenUserHatches: true
        }
    };
}

/* Advance development without punishing missed days */
export function updateEggDevelopment(egg, progress) {
    if (!egg || !egg.development) {
        throw new Error("A valid egg is required.");
    }

    const safeProgress = Math.max(
        0,
        Math.min(100, Math.round(progress))
    );

    return {
        ...egg,
        development: {
            ...egg.development,
            progress: safeProgress,
            readyToHatch: safeProgress >= 100
        }
    };
}

