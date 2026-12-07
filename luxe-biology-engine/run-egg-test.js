
import {
  generateEgg,
  startEggDevelopment,
  refreshEggDevelopment,
  hatchEgg
} from "./egg-generator.js";

const profile = {
  primaryInfluence: "jellyfish",
  secondaryInfluences: ["fungi", "plants"]
};

console.log("\n♡ KATELYN'S LUXE LIFE — EGG DEVELOPMENT TEST ♡\n");

// 1. Generate the biological egg
let egg = generateEgg(profile);

console.log("1. GENERATED BIOLOGICAL EGG");
console.log(JSON.stringify(egg, null, 2));

// 2. Start the seven-day clock
const startDate = new Date("2026-12-01T12:00:00Z");

egg = startEggDevelopment(egg, startDate);

console.log("\n2. EGG DEVELOPMENT STARTED");
console.log("Started:", egg.development.startedAt);
console.log("Duration:", egg.development.durationDays, "days");

// 3. Test halfway through development
const halfwayDate = new Date(
  startDate.getTime() + 3.5 * 24 * 60 * 60 * 1000
);

const halfwayEgg = refreshEggDevelopment(egg, halfwayDate);

console.log("\n3. AFTER THREE AND A HALF DAYS");
console.log("Progress:", halfwayEgg.development.progress + "%");
console.log("Ready to hatch:", halfwayEgg.development.readyToHatch);
console.log("Alien visible:", halfwayEgg.revealRules.alienVisible);

// 4. Test the end of seven days
const finalDate = new Date(
  startDate.getTime() + 7 * 24 * 60 * 60 * 1000
);

const readyEgg = refreshEggDevelopment(egg, finalDate);

console.log("\n4. AFTER SEVEN DAYS");
console.log("Progress:", readyEgg.development.progress + "%");
console.log("Ready to hatch:", readyEgg.development.readyToHatch);
console.log("Alien visible:", readyEgg.revealRules.alienVisible);

// 5. Confirm the egg has NOT hatched automatically
console.log("\n5. BEFORE USER CHOOSES TO HATCH");
console.log(
  "Still inside egg:",
  readyEgg.revealRules.revealOnlyWhenUserHatches
);

// 6. User explicitly chooses to hatch
const hatchedEgg = hatchEgg(readyEgg, finalDate);

console.log("\n6. AFTER USER CHOOSES TO HATCH");
console.log("Hatched at:", hatchedEgg.development.hatchedAt);
console.log(
  "Waiting for creature generation:",
  !hatchedEgg.revealRules.revealOnlyWhenUserHatches
);

console.log("\n♡ EGG DEVELOPMENT TEST COMPLETE ♡\n");


