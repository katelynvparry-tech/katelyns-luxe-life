
/*
  KATELYN'S LUXE LIFE
  Biological Inspiration Catalog

  These are real biological inspirations.
  They guide fictional alien characteristics.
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
        }
    }

};

export function getBiologicalInfluence(id) {
    return biologyCatalog[id] || null;
}


