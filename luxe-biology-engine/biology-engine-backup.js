
/*
==================================================
 KATELYN'S LUXE LIFE
 BIOLOGICAL COMBINATION ENGINE
==================================================

Combines biological influences to create
the foundation for unique alien characters.

The primary influence has the strongest effect.
Secondary influences contribute additional traits.

This module does not generate the final alien
appearance. That will happen later.
*/

import { getBiologicalInfluence } from "./biology-catalog.js";


/* -----------------------------------------------
   HELPER: Remove duplicate values
------------------------------------------------ */

function unique(values) {
    return [...new Set(values)];
}


/* -----------------------------------------------
   HELPER: Deterministic selection

   The same seed and inputs produce the same result.
------------------------------------------------ */

function seededNumber(seed, text) {
    const input = `${seed}:${text}`;
    let hash = 2166136261;

    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0) / 4294967296;
}


/* -----------------------------------------------
   MAIN: Build a biological profile
------------------------------------------------ */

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

    const influences = [
        {
            id: primary,
            role: "primary",
            strength: 1
        },
        ...secondaryIds.map(id => ({
            id,
            role: "secondary",
            strength: 0.5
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


    /* -------------------------------------------
       Collect traits while preserving their source
    -------------------------------------------- */

    const traitSources = {
        movement: [],
        texture: [],
        visual: [],
        environment: []
    };

    for (const influence of resolvedInfluences) {

        for (const category of Object.keys(traitSources)) {

            const traits =
                influence.data.traits[category] || [];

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


    /* -------------------------------------------
       Build combined trait collections
    -------------------------------------------- */

    const traits = {};

    for (const category of Object.keys(traitSources)) {

        traits[category] = unique(
            traitSources[category].map(item => item.value)
        );
    }


    /* -------------------------------------------
       Choose a primary signature trait
    -------------------------------------------- */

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


    /* -------------------------------------------
       Return the complete profile
    -------------------------------------------- */

    return {

        profileVersion: 1,

        seed,

        primaryInfluence: {
            id: primary,
            name: primaryInfluence.name
        },

        secondaryInfluences: secondaryIds.map(id => {
            const influence = getBiologicalInfluence(id);

            return {
                id,
                name: influence.name
            };
        }),

        influenceHierarchy: resolvedInfluences.map(item => ({
            id: item.id,
            name: item.data.name,
            role: item.role,
            strength: item.strength
        })),

        traits,

        traitSources,

        primarySignature,

        createdAt: new Date().toISOString()

    };
}


/* -----------------------------------------------
   HELPER: Explain the combination
------------------------------------------------ */

export function describeBiologicalProfile(profile) {

    const primary = profile.primaryInfluence.name;

    const secondary = profile.secondaryInfluences
        .map(item => item.name);

    if (secondary.length === 0) {
        return `A character primarily inspired by ${primary}.`;
    }

    return (
        `A character primarily inspired by ${primary}, ` +
        `with additional influences from ${secondary.join(", ")}.`
    );
}


