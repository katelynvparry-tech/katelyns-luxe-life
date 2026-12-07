
import { createBiologicalProfile } from "./biology-engine.js";

import {
    generateEgg,
    updateEggDevelopment
} from "./egg-generator.js";

// Our first alien's biological combination
const profile = createBiologicalProfile({
    primary: "jellyfish",
    secondary: ["fungi", "plants"],
    seed: "first-luxe-alien"
});

// Generate its egg
const egg = generateEgg(profile);

console.log("♡ LUXE LIFE EGG EXPERIMENT ♡");

console.log("\nBIOLOGICAL IDENTITY:");
console.log(egg.biologicalIdentity);

console.log("\nEGG SHELL:");
console.log(egg.shell);

console.log("\nEGG BEHAVIOR:");
console.log(egg.behavior);

console.log("\nENVIRONMENT:");
console.log(egg.environment);

console.log("\nDEVELOPMENT:");
console.log(egg.development);

console.log("\nREVEAL PROTECTION:");
console.log(egg.revealRules);

// Simulate development reaching 50%
const growingEgg = updateEggDevelopment(egg, 50);

console.log("\nAFTER DEVELOPMENT:");
console.log(growingEgg.development);

console.log("\n♡ THE LITTLE ONE IS STILL INSIDE ♡");

