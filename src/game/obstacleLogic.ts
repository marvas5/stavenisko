import type { VehicleId } from './state';
import type { ObstacleDef } from './projects';

export function isCorrectVehicle(obstacle: ObstacleDef, vehicle: VehicleId): boolean {
  return obstacle.correctVehicle === vehicle;
}

export function getVehicleChoices(
  ownedVehicles: VehicleId[],
  obstacle: ObstacleDef
): VehicleId[] {
  const pool = [...new Set(ownedVehicles)];
  if (!pool.includes(obstacle.correctVehicle)) {
    pool.push(obstacle.correctVehicle);
  }
  const wrong = pool.filter((v) => v !== obstacle.correctVehicle);
  const choices: VehicleId[] = [obstacle.correctVehicle];
  while (choices.length < Math.min(3, pool.length) && wrong.length > 0) {
    const pick = wrong.splice(Math.floor(Math.random() * wrong.length), 1)[0];
    if (pick) choices.push(pick);
  }
  if (choices.length < 2 && pool.length > 1) {
    const extra = pool.find((v) => !choices.includes(v));
    if (extra) choices.push(extra);
  }
  return shuffle(choices).slice(0, 3);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
