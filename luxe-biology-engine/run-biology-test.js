
import {
    createBiologicalProfile,
    describeBiologicalProfile
} from "./biology-engine.js";

// Our first alien's biological influences
const profile = createBiologicalProfile({
    primary: "jellyfish",
    secondary: ["fungi", "plants"],
    seed: "first-luxe-alien"
});

console.log("♡ LUXE LIFE BIOLOGY EXPERIMENT ♡");

console.log("\nBIOLOGICAL PROFILE:");
console.log(describeBiologicalProfile(profile));

console.log("\nPRIMARY SIGNATURE:");
console.log(profile.primarySignature);

console.log("\nCOMBINED TRAITS:");
console.log(JSON.stringify(profile.traits, null, 2));

console.log("\nTRAIT SOURCES:");
console.log(JSON.stringify(profile.traitSources, null, 2));

