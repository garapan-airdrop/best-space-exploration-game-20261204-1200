// Cargo and score: everything the skiff brings home. Helium-3, crystal
// shards and survey data, plus one score that turns the haul into a rank.
export const HELIUM_VALUE = 15;
export const CRYSTAL_VALUE = 20;
export const DATA_VALUE = 100;
export const SURVEY_VALUE = 150;

export function createCargo() {
  return { helium: 0, crystal: 0, data: 0, surveyed: 0 };
}

export function collectNode(cargo, node) {
  if (node.kind === 'helium') cargo.helium += 1;
  if (node.kind === 'crystal') cargo.crystal += 1;
  if (node.kind === 'data') cargo.data += 1;
}

export function cargoScore(cargo, hull) {
  return (
    cargo.helium * HELIUM_VALUE +
    cargo.crystal * CRYSTAL_VALUE +
    cargo.data * DATA_VALUE +
    cargo.surveyed * SURVEY_VALUE +
    Math.round(hull)
  );
}
