import type { ProjectId, VehicleId } from './state';

export interface ObstacleDef {
  id: string;
  label: string;
  emoji: string;
  correctVehicle: VehicleId;
  /** Which checkpoint: 0 ≈ 40%, 1 ≈ 80% of milestone taps */
  checkpoint: 0 | 1;
}

export interface MilestoneDef {
  id: string;
  name: string;
  actionWord: string;
  hint: string;
  maxTaps: number;
  obstacles: ObstacleDef[];
}

export interface ProjectDef {
  id: ProjectId;
  name: string;
  emoji: string;
  accentColor: string;
  milestones: MilestoneDef[];
}

export interface VehicleDef {
  id: VehicleId;
  name: string;
  emoji: string;
  price: number;
  description: string;
}

export const VEHICLES: VehicleDef[] = [
  { id: 'shovel', name: 'Lopata', emoji: '🔨', price: 0, description: 'Základné náradie' },
  { id: 'bulldozer', name: 'Buldozér', emoji: '🚜', price: 15, description: 'Zem a kamene' },
  { id: 'excavator', name: 'Bager', emoji: '🏗️', price: 25, description: 'Výkop a tunel' },
  { id: 'dumptruck', name: 'Nákladné auto', emoji: '🚚', price: 20, description: 'Štrk a sutina' },
  { id: 'crane', name: 'Žeriav', emoji: '🏗️', price: 30, description: 'Ťažké diely' },
];

export const PROJECTS: ProjectDef[] = [
  {
    id: 'building',
    name: 'Budova',
    emoji: '🏢',
    accentColor: '#e67e22',
    milestones: [
      {
        id: 'clear',
        name: 'Vyčisti pozemok',
        actionWord: 'Upratovanie',
        hint: 'Najprv musíme uklizať pozemok.',
        maxTaps: 10,
        obstacles: [
          { id: 'rock', label: 'Kameň', emoji: '🪨', correctVehicle: 'bulldozer', checkpoint: 0 },
          { id: 'dirt', label: 'Hromada zeme', emoji: '🟤', correctVehicle: 'bulldozer', checkpoint: 1 },
        ],
      },
      {
        id: 'dig',
        name: 'Vykop základy',
        actionWord: 'Kopanie',
        hint: 'Teraz kopáme jamu na základy.',
        maxTaps: 10,
        obstacles: [
          { id: 'deep-hole', label: 'Hlboká diera', emoji: '🕳️', correctVehicle: 'excavator', checkpoint: 0 },
          { id: 'mud', label: 'Blato', emoji: '💧', correctVehicle: 'excavator', checkpoint: 1 },
        ],
      },
      {
        id: 'walls',
        name: 'Postav steny',
        actionWord: 'Stavanie',
        hint: 'Nakoniec postavíme steny.',
        maxTaps: 10,
        obstacles: [
          { id: 'bricks', label: 'Tehly navrchu', emoji: '🧱', correctVehicle: 'crane', checkpoint: 0 },
          { id: 'beam', label: 'Ťažká nosník', emoji: '⬛', correctVehicle: 'crane', checkpoint: 1 },
        ],
      },
    ],
  },
  {
    id: 'highway',
    name: 'Cesta',
    emoji: '🛣️',
    accentColor: '#3498db',
    milestones: [
      {
        id: 'stones',
        name: 'Odstráň kamene',
        actionWord: 'Čistenie',
        hint: 'Najprv odstránime kamene z cesty.',
        maxTaps: 10,
        obstacles: [
          { id: 'dirt-pile', label: 'Kopa zeminy', emoji: '🟫', correctVehicle: 'bulldozer', checkpoint: 0 },
          { id: 'boulder', label: 'Veľký kameň', emoji: '🪨', correctVehicle: 'bulldozer', checkpoint: 1 },
        ],
      },
      {
        id: 'gravel',
        name: 'Násyp štrk',
        actionWord: 'Štrkovanie',
        hint: 'Na cestu nasypeme štrk.',
        maxTaps: 10,
        obstacles: [
          { id: 'gravel-pile', label: 'Hromada štrku', emoji: '⛰️', correctVehicle: 'dumptruck', checkpoint: 0 },
          { id: 'rubble', label: 'Sutina', emoji: '🪨', correctVehicle: 'dumptruck', checkpoint: 1 },
        ],
      },
      {
        id: 'pave',
        name: 'Asfaltuj',
        actionWord: 'Asfaltovanie',
        hint: 'Nakoniec položíme asfalt.',
        maxTaps: 10,
        obstacles: [
          { id: 'big-hole', label: 'Veľká jamka', emoji: '🕳️', correctVehicle: 'excavator', checkpoint: 0 },
          { id: 'wet-patch', label: 'Blatová jamka', emoji: '💧', correctVehicle: 'excavator', checkpoint: 1 },
        ],
      },
    ],
  },
  {
    id: 'metro',
    name: 'Metro',
    emoji: '🚇',
    accentColor: '#9b59b6',
    milestones: [
      {
        id: 'tunnel',
        name: 'Vykop tunel',
        actionWord: 'Kopanie tunela',
        hint: 'Pod zemou vykopáme tunel.',
        maxTaps: 10,
        obstacles: [
          { id: 'tunnel-rock', label: 'Skala v tuneli', emoji: '🪨', correctVehicle: 'bulldozer', checkpoint: 0 },
          { id: 'tunnel-mud', label: 'Blato', emoji: '💧', correctVehicle: 'excavator', checkpoint: 1 },
        ],
      },
      {
        id: 'rails',
        name: 'Polož koľaje',
        actionWord: 'Koľajnice',
        hint: 'Do tunela položíme koľaje.',
        maxTaps: 10,
        obstacles: [
          { id: 'rails-deliver', label: 'Koľajnicová súprava', emoji: '🚃', correctVehicle: 'dumptruck', checkpoint: 0 },
          { id: 'sleepers', label: 'Pražce', emoji: '🪵', correctVehicle: 'dumptruck', checkpoint: 1 },
        ],
      },
      {
        id: 'station',
        name: 'Otvor stanicu',
        actionWord: 'Stanica',
        hint: 'Nakoniec otvoríme stanicu.',
        maxTaps: 10,
        obstacles: [
          { id: 'station-rock', label: 'Skala pri vchode', emoji: '🪨', correctVehicle: 'bulldozer', checkpoint: 0 },
          { id: 'station-crane', label: 'Stropná doska', emoji: '⬛', correctVehicle: 'crane', checkpoint: 1 },
        ],
      },
    ],
  },
];

export function getProject(id: ProjectId): ProjectDef {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown project: ${id}`);
  return p;
}

export function getVehicle(id: VehicleId): VehicleDef {
  const v = VEHICLES.find((x) => x.id === id);
  if (!v) throw new Error(`Unknown vehicle: ${id}`);
  return v;
}

/** Progress thresholds (0–1) that trigger obstacles */
export const OBSTACLE_THRESHOLDS: Record<0 | 1, number> = {
  0: 0.4,
  1: 0.8,
};

export function getCurrentMilestone(project: ProjectDef, milestoneIndex: number): MilestoneDef {
  return project.milestones[milestoneIndex] ?? project.milestones[0];
}

export function getObstacleForCheckpoint(
  milestone: MilestoneDef,
  checkpoint: 0 | 1
): ObstacleDef | undefined {
  return milestone.obstacles.find((o) => o.checkpoint === checkpoint);
}
