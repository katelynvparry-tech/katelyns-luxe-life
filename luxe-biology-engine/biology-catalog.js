
/*
==================================================
 KATELYN'S LUXE LIFE
 EXPANDED BIOLOGICAL CATALOG
 Version 2
==================================================
Real biological structures inspire fictional
alien egg architecture and hybrid development.
*/

export const biologyCatalog = {

    jellyfish: {
        name: "Jellyfish",
        category: "Marine Invertebrates",

        traits: {
            movement: ["floating", "pulsing", "drifting"],
            texture: ["translucent", "gelatinous"],
            visual: ["soft glow", "bell-shaped forms"],
            environment: ["aquatic", "oceanic"]
        },

        architecture: {
            baseShapes: ["bell", "dome", "rounded"],
            shellStructures: ["gelatinous layers", "radial folds"],
            surfacePatterns: ["flowing lines", "radial patterns"],
            extensions: ["soft trailing lobes"],
            growthPatterns: ["radial expansion", "pulsing expansion"],
            flexibility: "high"
        },

        reproduction: {
            forms: ["egg"],
            preferredForm: "egg",
            structure: ["translucent gelatinous capsule", "soft radial membrane"],
            protection: ["flexible membrane", "hydrated gel layers"],
            development: ["free-floating", "water-supported development"],
            hybridCompatibility: ["gelatinous capsule", "radial membrane"]
        },

        eggBehavior: {
            movement: ["gentle drifting", "rhythmic pulsing"],
            glow: ["diffused", "bioluminescent-inspired"],
            clues: ["faint internal light", "rippling surface"]
        }
    },

    fungi: {
        name: "Fungi",
        category: "Fungi",

        traits: {
            movement: ["slow growth", "expanding"],
            texture: ["velvety", "spongy"],
            visual: ["cap-like forms", "spores", "branching patterns"],
            environment: ["forest", "moist", "shaded"]
        },

        architecture: {
            baseShapes: ["bulb", "clustered", "irregular"],
            shellStructures: ["layered growth", "protective outer layers"],
            surfacePatterns: ["spore-like dots", "branching networks"],
            extensions: ["rounded lobes", "branching protrusions"],
            growthPatterns: ["radial budding", "cluster expansion"],
            flexibility: "medium"
        },

        reproduction: {
            forms: ["spore"],
            preferredForm: "spore",
            structure: ["spore cluster", "protective spore capsule"],
            protection: ["velvety outer coating", "layered fungal tissue"],
            development: ["cluster budding", "moisture-responsive development"],
            hybridCompatibility: ["spore capsule", "clustered pod"]
        },

        eggBehavior: {
            movement: ["slow expansion", "subtle surface growth"],
            glow: ["soft scattered glow"],
            clues: ["floating spore-like particles", "new surface clusters"]
        }
    },

    anemone: {
        name: "Sea Anemone",
        category: "Marine Invertebrates",

        traits: {
            movement: ["swaying", "contracting", "extending"],
            texture: ["soft", "tentacled"],
            visual: ["radiating tendrils", "colorful tips"],
            environment: ["marine", "reef"]
        },

        architecture: {
            baseShapes: ["radial", "rounded", "column"],
            shellStructures: ["radial ridges", "flexible outer layers"],
            surfacePatterns: ["radiating lines", "concentric rings"],
            extensions: ["flexible tendrils", "frilled edges"],
            growthPatterns: ["radial expansion", "circular development"],
            flexibility: "high"
        },

        reproduction: {
            forms: ["egg"],
            preferredForm: "egg",
            structure: ["radial egg capsule", "soft flexible membrane"],
            protection: ["flexible ridged casing", "protective gel"],
            development: ["water-supported development", "radial growth"],
            hybridCompatibility: ["radial capsule", "tendril-fringed casing"]
        },

        eggBehavior: {
            movement: ["gentle swaying", "contracting and extending"],
            glow: ["glowing tips"],
            clues: ["moving surface extensions", "radiating light"]
        }
    },

    plants: {
        name: "Plants",
        category: "Botanical",

        traits: {
            movement: ["unfurling", "growing", "bending toward light"],
            texture: ["leaf-like", "waxy", "fibrous"],
            visual: ["veins", "petals", "leaf patterns"],
            environment: ["terrestrial", "sunlight"]
        },

        architecture: {
            baseShapes: ["seed pod", "teardrop", "oval"],
            shellStructures: ["protective layers", "overlapping scales"],
            surfacePatterns: ["leaf veins", "growth rings"],
            extensions: ["leaf-like flanges", "protective tips"],
            growthPatterns: ["unfurling", "layered expansion"],
            flexibility: "medium"
        },

        reproduction: {
            forms: ["seed"],
            preferredForm: "seed",
            structure: ["seed pod", "layered botanical casing"],
            protection: ["overlapping scales", "fibrous outer coat"],
            development: ["dormant seed development", "light-responsive growth"],
            hybridCompatibility: ["seed pod", "layered botanical capsule"]
        },

        eggBehavior: {
            movement: ["slow unfurling", "bending toward light"],
            glow: ["warm light"],
            clues: ["illuminated veins", "subtle leaf-like movement"]
        }
    }

};

/* Retrieve a biological influence */
export function getBiologicalInfluence(id) {
    return biologyCatalog[id] || null;
}

/* Retrieve all available influences */
export function getAllBiologicalInfluences() {
    return Object.keys(biologyCatalog).map(id => ({
        id,
        ...biologyCatalog[id]
    }));
}





/*
 * Resolve reproductive biology for a pure species or hybrid.
 * The primary influence anchors inherited biology, while every
 * secondary influence contributes compatible structures.
 * Hybrid form is determined by the parents' reproductive biology,
 * never by a cosmetic random choice.
 */
export function getReproductiveBlueprint(profile = {}) {
    const primaryId = profile.primaryInfluence;
    const secondaryIds = [...new Set(
        (Array.isArray(profile.secondaryInfluences) ? profile.secondaryInfluences : [])
            .filter(id => id && id !== primaryId)
    )];

    if (!primaryId || !biologyCatalog[primaryId]) {
        throw new Error("A valid primary biological influence is required.");
    }

    const ids = [primaryId, ...secondaryIds];
    const parents = ids.map(id => {
        const influence = biologyCatalog[id];
        if (!influence) throw new Error("Unknown biological influence: " + id);
        return { id, name: influence.name, reproduction: influence.reproduction };
    });

    const forms = [...new Set(parents.flatMap(parent =>
        parent.reproduction?.forms || []
    ))];

    const isHybrid = parents.length > 1;
    const sameForm = forms.length === 1;
    const reproductiveForm = !isHybrid
        ? (parents[0].reproduction?.preferredForm || forms[0])
        : (sameForm ? forms[0] : "hybrid-capsule");

    const structures = [...new Set(parents.flatMap(parent =>
        parent.reproduction?.hybridCompatibility || parent.reproduction?.structure || []
    ))];

    const protections = [...new Set(parents.flatMap(parent =>
        parent.reproduction?.protection || []
    ))];

    const development = [...new Set(parents.flatMap(parent =>
        parent.reproduction?.development || []
    ))];

    return {
        isHybrid,
        parentInfluences: ids,
        parentNames: parents.map(parent => parent.name),
        inheritedForms: forms,
        reproductiveForm,
        formLabel: reproductiveForm === "hybrid-capsule"
            ? "Unique hybrid reproductive capsule"
            : reproductiveForm.charAt(0).toUpperCase() + reproductiveForm.slice(1),
        structure: structures,
        protection: protections,
        development,
        inheritance: {
            primaryInfluence: primaryId,
            secondaryInfluences: secondaryIds,
            rule: "Primary biology anchors the blueprint; compatible secondary traits are inherited without erasing the primary lineage.",
            hybridNovelty: isHybrid
                ? "Distinct parent structures may combine into a new hybrid reproductive structure."
                : "Pure-lineage reproductive structure."
        }
    };
}

/* Convenience helper for catalog-driven hybrid checks. */
export function getHybridReproductiveBlueprint(primaryInfluence, secondaryInfluences = []) {
    return getReproductiveBlueprint({ primaryInfluence, secondaryInfluences });
}
