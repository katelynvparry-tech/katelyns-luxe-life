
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



