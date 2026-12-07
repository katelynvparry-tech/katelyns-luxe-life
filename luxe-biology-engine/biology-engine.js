
/*
==================================================
 KATELYN'S LUXE LIFE
 BIOLOGICAL COMBINATION ENGINE
 Version 2
==================================================
Primary influence: 50%
Secondary influences combined: 50%
If there are no secondary influences, primary = 100%.

The same inputs and seed produce the same
biological profile.
*/

import { getBiologicalInfluence } from "./biology-catalog.js";

/* Remove duplicate values */
function unique(values) {
    return [...new Set(values)];
}

/* Repeatable random number generator */
function seededNumber(seed, text) {
    const input = `${seed}:${text}`;
    let hash = 2166136261;

    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0) / 4294967296;
}

/* Choose a trait using influence weights */
function weightedChoice(items, seed) {
    if (!items.length) return null;

    const totalWeight = items.reduce(
        (sum, item) => sum + item.strength,
        0
    );

    let target = seededNumber(seed, "weighted-choice") * totalWeight;

    for (const item of items) {
        target -= item.strength;

        if (target < 0) {
            return item;
        }
    }

    return items[items.length - 1];
}

/* Build a biological profile */
export function createBiologicalProfile({
    primary,
    secondary = [],
    seed = "luxe-life"
}) {
    if (!primary) {
        throw new Error("A primary biological influence is required.");
    }

    const primaryInfluence = getBiologicalInfluence(primary);

    if (!primaryInfluence) {
        throw new Error(`Unknown primary influence: ${primary}`);
    }

    const secondaryIds = unique(secondary)
        .filter(id => id !== primary);

    const secondaryWeight = secondaryIds.length
        ? 0.5 / secondaryIds.length
        : 0;

    const influences = [
        {
            id: primary,
            role: "primary",
            strength: secondaryIds.length ? 0.5 : 1
        },
        ...secondaryIds.map(id => ({
            id,
            role: "secondary",
            strength: secondaryWeight
        }))
    ];

    const resolvedInfluences = influences.map(influence => {
        const data = getBiologicalInfluence(influence.id);

        if (!data) {
            throw new Error(
                `Unknown secondary influence: ${influence.id}`
            );
        }

        return {
            ...influence,
            data
        };
    });

    /* Collect traits and preserve their sources */
    const traitSources = {
        movement: [],
        texture: [],
        visual: [],
        environment: []
    };

    for (const influence of resolvedInfluences) {
        for (const category of Object.keys(traitSources)) {
            const traits = influence.data.traits[category] || [];

            for (const trait of traits) {
                traitSources[category].push({
                    value: trait,
                    source: influence.id,
                    role: influence.role,
                    strength: influence.strength
                });
            }
        }
    }

    /* Combine traits without duplicates */
    const traits = {};

    for (const category of Object.keys(traitSources)) {
        traits[category] = unique(
            traitSources[category].map(item => item.value)
        );
    }

    /* Select the primary biological signature */
    const primaryVisualTraits =
        primaryInfluence.traits.visual || [];

    const primarySignature = primaryVisualTraits.length
        ? primaryVisualTraits[
            Math.floor(
                seededNumber(seed, "primary-signature") *
                primaryVisualTraits.length
            )
        ]
        : null;

    /* Weighted signature selection across all influences */
    const weightedSignature = weightedChoice(
        resolvedInfluences.flatMap(influence =>
            (influence.data.traits.visual || []).map(value => ({
                value,
                source: influence.id,
                role: influence.role,
                strength: influence.strength
            }))
        ),
        seed + ":visual"
    );

    return {
        profileVersion: 2,
        seed,

        primaryInfluence: {
            id: primary,
            name: primaryInfluence.name
        },

        secondaryInfluences: secondaryIds.map(id => ({
            id,
            name: getBiologicalInfluence(id).name
        })),

        influenceHierarchy: resolvedInfluences.map(item => ({
            id: item.id,
            name: item.data.name,
            role: item.role,
            strength: item.strength,
            percentage: Math.round(item.strength * 100)
        })),

        traits,
        traitSources,

        primarySignature,

        weightedSignature,

        createdAt: new Date().toISOString()
    };
}

/* Describe the biological combination */
export function describeBiologicalProfile(profile) {
    const primary = profile.primaryInfluence.name;

    const secondary = profile.secondaryInfluences
        .map(item => item.name);

    if (!secondary.length) {
        return `A character primarily inspired by ${primary}.`;
    }

    return (
        `A character primarily inspired by ${primary}, ` +
        `with additional influences from ${secondary.join(", ")}.`
    );
}

