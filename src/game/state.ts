export type ProjectId = 'building' | 'highway' | 'metro';
export type VehicleId = 'shovel' | 'bulldozer' | 'excavator' | 'dumptruck' | 'crane';
export type ScreenId = 'menu' | 'site' | 'shop' | 'win';

// The main interface representing the game's persistent state.
// All gameplay progress, player assets, and UI navigation reside here.
export interface GameState {
  project: ProjectId | null;
  milestoneIndex: number;
  milestoneProgress: number;
  coins: number;
  ownedVehicles: VehicleId[];
  completedProjects: ProjectId[];
  currentScreen: ScreenId;
  /** Index of obstacle checkpoints cleared this milestone (0 or 1) */
  obstaclesCleared: number;
  /** When true, show obstacle modal */
  pendingObstacle: boolean;
  /** Which obstacle slot (0 = 40%, 1 = 80%) */
  pendingObstacleIndex: number;
}

const STORAGE_KEY = 'construction-kids-save';

const DEFAULT_STATE: GameState = {
  project: null,
  milestoneIndex: 0,
  milestoneProgress: 0,
  coins: 0,
  ownedVehicles: ['shovel'],
  completedProjects: [],
  currentScreen: 'menu',
  obstaclesCleared: 0,
  pendingObstacle: false,
  pendingObstacleIndex: 0,
};

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      ownedVehicles: parsed.ownedVehicles?.length
        ? [...new Set(['shovel', ...parsed.ownedVehicles])]
        : ['shovel'],
      currentScreen: 'menu',
      pendingObstacle: false,
      pendingObstacleIndex: 0,
      obstaclesCleared: 0,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state: GameState): void {
  const { coins, ownedVehicles, completedProjects } = state;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ coins, ownedVehicles, completedProjects })
  );
}

export function resetProjectProgress(state: GameState): GameState {
  return {
    ...state,
    milestoneIndex: 0,
    milestoneProgress: 0,
    obstaclesCleared: 0,
    pendingObstacle: false,
    pendingObstacleIndex: 0,
  };
}

export function startProject(state: GameState, project: ProjectId): GameState {
  return {
    ...resetProjectProgress(state),
    project,
    currentScreen: 'site',
  };
}

export function ownsVehicle(state: GameState, id: VehicleId): boolean {
  return state.ownedVehicles.includes(id);
}
