import type { GameState, ProjectId } from '../game/state';
import { saveState } from '../game/state';
import {
  PROJECTS,
  VEHICLES,
  getProject,
  getCurrentMilestone,
  getObstacleForCheckpoint,
  OBSTACLE_THRESHOLDS,
  getVehicle,
} from '../game/projects';
import type { ObstacleDef, MilestoneDef, ProjectDef } from '../game/projects';
import { isCorrectVehicle, getVehicleChoices } from '../game/obstacleLogic';
import { CanvasScene } from '../game/canvasScene';
import {
  el,
  bigButton,
  projectCard,
  vehicleRow,
  updateCoinsDisplay,
} from './components';
import { speak } from '../audio/speech';
import { playTap, playCollect, playSuccess, playWrong, playPurchase } from '../audio/sfx';

export type GameActions = {
  getState: () => GameState;
  setState: (s: GameState) => void;
  navigate: (screen: GameState['currentScreen']) => void;
  refresh: () => void;
};

let canvasScene: CanvasScene | null = null;

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function shouldTriggerObstacle(
  state: GameState,
  maxTaps: number,
  checkpoint: 0 | 1
): boolean {
  if (state.obstaclesCleared > checkpoint) return false;
  const ratio = maxTaps > 0 ? state.milestoneProgress / maxTaps : 0;
  return ratio >= OBSTACLE_THRESHOLDS[checkpoint];
}

export function renderScreen(root: HTMLElement, actions: GameActions): void {
  const state = actions.getState();
  updateCoinsDisplay(state.coins);
  root.innerHTML = '';

  switch (state.currentScreen) {
    case 'menu':
      renderMenu(root, actions);
      break;
    case 'site':
      renderSite(root, actions);
      break;
    case 'shop':
      renderShop(root, actions);
      break;
    case 'win':
      renderWin(root, actions);
      break;
  }
}

function renderMenu(root: HTMLElement, actions: GameActions): void {
  const state = actions.getState();
  const screen = el('div', 'screen');
  screen.append(el('h1', 'screen-title', 'Vyber projekt'));
  screen.append(el('p', 'screen-subtitle', 'Čo dnes postavíme?'));

  const grid = el('div', 'project-grid');
  for (const p of PROJECTS) {
    grid.append(
      projectCard(p.emoji, p.name, state.completedProjects.includes(p.id), () => {
        const next = actions.getState();
        actions.setState(startProjectFromMenu(next, p.id));
        speak(p.name);
        persistAndRefresh(actions);
      })
    );
  }
  screen.append(grid);

  const shopBtn = bigButton('Obchod 🛒', 'btn btn-secondary');
  shopBtn.addEventListener('click', () => actions.navigate('shop'));
  screen.append(shopBtn);
  root.append(screen);
}

function startProjectFromMenu(state: GameState, project: ProjectId): GameState {
  return {
    ...state,
    project,
    milestoneIndex: 0,
    milestoneProgress: 0,
    obstaclesCleared: 0,
    pendingObstacle: false,
    pendingObstacleIndex: 0,
    currentScreen: 'site',
  };
}

function renderSite(root: HTMLElement, actions: GameActions): void {
  const state = actions.getState();
  if (!state.project) {
    actions.navigate('menu');
    return;
  }

  const project = getProject(state.project);
  const milestone = getCurrentMilestone(project, state.milestoneIndex);
  const screen = el('div', 'screen');

  const canvasWrap = el('div', 'canvas-wrap');
  const canvas = document.createElement('canvas');
  canvasWrap.append(canvas);
  screen.append(canvasWrap);

  canvasScene = new CanvasScene(canvas);
  canvasScene.setProject(project, state.milestoneIndex);
  canvasScene.draw({
    progress: state.milestoneProgress,
    maxTaps: milestone.maxTaps,
    reducedMotion: reducedMotion(),
  });

  const header = el('div', 'milestone-header');
  header.append(el('h2', 'milestone-name', milestone.name));
  const hintRow = el('div', 'hint-row');
  hintRow.append(el('p', 'hint-text', milestone.hint));
  const hintBtn = document.createElement('button');
  hintBtn.className = 'hint-btn';
  hintBtn.type = 'button';
  hintBtn.textContent = '🔊';
  hintBtn.setAttribute('aria-label', 'Prečítaj radu');
  hintBtn.addEventListener('click', () => speak(milestone.hint));
  hintRow.append(hintBtn);
  header.append(hintRow);
  screen.append(header);

  const chips = el('div', 'vehicles-owned');
  for (const vid of state.ownedVehicles) {
    const v = getVehicle(vid);
    chips.append(el('span', 'vehicle-chip', v.emoji));
  }
  screen.append(chips);

  const tabs = el('div', 'tab-bar');
  const shopTab = bigButton('Obchod', 'btn btn-secondary');
  shopTab.addEventListener('click', () => actions.navigate('shop'));
  const menuTab = bigButton('Menu', 'btn btn-secondary');
  menuTab.addEventListener('click', () => {
    actions.setState({ ...actions.getState(), currentScreen: 'menu', project: null });
    persistAndRefresh(actions);
  });
  tabs.append(shopTab, menuTab);
  screen.append(tabs);

  const work = el('div', 'work-area');
  const workBtn = bigButton('Pracovať! 💪', 'btn btn-primary');
  workBtn.addEventListener('click', () => onWorkTap(actions, project, milestone));
  work.append(workBtn);
  screen.append(work);

  root.append(screen);

  if (state.pendingObstacle) {
    const obstacle = getObstacleForCheckpoint(milestone, state.pendingObstacleIndex);
    if (obstacle) {
      showObstacleModal(actions, obstacle, state);
    }
  }
}

function onWorkTap(actions: GameActions, project: ProjectDef, milestone: MilestoneDef): void {
  let state = actions.getState();
  if (state.pendingObstacle) return;

  playTap();
  speak(milestone.actionWord);

  state = {
    ...state,
    milestoneProgress: Math.min(state.milestoneProgress + 1, milestone.maxTaps),
    coins: state.coins + 1,
  };
  playCollect();

  if (state.milestoneProgress >= milestone.maxTaps) {
    actions.setState(state);
    completeMilestone(actions, project, milestone);
    return;
  }

  actions.setState(state);
  persistAndRefresh(actions);

  const updated = actions.getState();
  for (const cp of [0, 1] as const) {
    if (shouldTriggerObstacle(updated, milestone.maxTaps, cp)) {
      actions.setState({
        ...updated,
        pendingObstacle: true,
        pendingObstacleIndex: cp,
      });
      persistAndRefresh(actions);
      return;
    }
  }
}

function completeMilestone(
  actions: GameActions,
  project: ProjectDef,
  _milestone: MilestoneDef
): void {
  let state = actions.getState();
  playSuccess();
  speak('Výborne!');
  state = {
    ...state,
    coins: state.coins + 5,
    milestoneProgress: 0,
    obstaclesCleared: 0,
    pendingObstacle: false,
    milestoneIndex: state.milestoneIndex + 1,
  };

  if (state.milestoneIndex >= project.milestones.length) {
    if (state.project && !state.completedProjects.includes(state.project)) {
      state.completedProjects = [...state.completedProjects, state.project];
    }
    actions.setState({ ...state, currentScreen: 'win' });
    persistAndRefresh(actions);
    return;
  }

  const nextMilestone = getCurrentMilestone(project, state.milestoneIndex);
  speak(nextMilestone.name);
  actions.setState(state);
  persistAndRefresh(actions);
}

function showObstacleModal(
  actions: GameActions,
  obstacle: ObstacleDef,
  state: GameState
): void {
  const existing = document.querySelector('.modal-overlay');
  if (existing) return;

  const overlay = el('div', 'modal-overlay');
  const modal = el('div', 'modal');
  modal.append(el('h3', 'modal-title', 'Prekážka!'));
  modal.append(el('span', 'modal-obstacle-emoji', obstacle.emoji));
  modal.append(el('p', 'screen-subtitle', obstacle.label));
  modal.append(el('p', 'hint-text', 'Vyber správne vozidlo:'));

  const choices = el('div', 'vehicle-choices');
  const vehicleOptions = getVehicleChoices(state.ownedVehicles, obstacle);

  for (const vid of vehicleOptions) {
    const v = getVehicle(vid);
    const btn = document.createElement('button');
    btn.className = 'vehicle-choice';
    btn.type = 'button';
    btn.textContent = v.emoji;
    btn.setAttribute('aria-label', v.name);
    btn.addEventListener('click', () => {
      if (isCorrectVehicle(obstacle, vid)) {
        playSuccess();
        speak('Super!');
        let s = actions.getState();
        s = {
          ...s,
          coins: s.coins + 3,
          obstaclesCleared: Math.max(s.obstaclesCleared, s.pendingObstacleIndex + 1),
          pendingObstacle: false,
        };
        actions.setState(s);
        overlay.remove();
        persistAndRefresh(actions);
      } else {
        playWrong();
        speak('Skús iné vozidlo');
        modal.classList.add('shake');
        setTimeout(() => modal.classList.remove('shake'), 400);
      }
    });
    choices.append(btn);
  }
  modal.append(choices);
  overlay.append(modal);
  document.body.append(overlay);
  speak(obstacle.label);
}

function renderShop(root: HTMLElement, actions: GameActions): void {
  const state = actions.getState();
  const screen = el('div', 'screen');
  screen.append(el('h1', 'screen-title', 'Obchod'));
  screen.append(el('p', 'screen-subtitle', 'Kúp si vozidlá za mince'));

  const list = el('div', 'shop-list');
  for (const v of VEHICLES) {
    if (v.id === 'shovel') continue;
    const owned = state.ownedVehicles.includes(v.id);
    const canAfford = state.coins >= v.price;
    list.append(
      vehicleRow(v.emoji, v.name, v.price, owned, canAfford, () => {
        if (owned || state.coins < v.price) return;
        const s = actions.getState();
        if (s.ownedVehicles.includes(v.id) || s.coins < v.price) return;
        actions.setState({
          ...s,
          coins: s.coins - v.price,
          ownedVehicles: [...s.ownedVehicles, v.id],
        });
        playPurchase();
        speak(v.name);
        persistAndRefresh(actions);
      })
    );
  }
  screen.append(list);

  const back = bigButton(
    state.project ? 'Späť na stavenisko' : 'Späť do menu',
    'btn btn-primary'
  );
  back.addEventListener('click', () => {
    actions.navigate(state.project ? 'site' : 'menu');
  });
  screen.append(back);
  root.append(screen);
}

function renderWin(root: HTMLElement, actions: GameActions): void {
  const state = actions.getState();
  const screen = el('div', 'screen');

  const canvasWrap = el('div', 'canvas-wrap');
  const canvas = document.createElement('canvas');
  canvasWrap.append(canvas);
  screen.append(canvasWrap);

  if (state.project) {
    const project = getProject(state.project);
    canvasScene = new CanvasScene(canvas);
    canvasScene.setProject(project, project.milestones.length - 1);
    canvasScene.spawnConfetti(reducedMotion());
    canvasScene.draw({
      progress: 10,
      maxTaps: 10,
      reducedMotion: reducedMotion(),
      confetti: true,
    });
  }

  screen.append(el('div', 'win-emoji', '🎉'));
  screen.append(el('h1', 'screen-title', 'Projekt je hotový!'));
  screen.append(el('p', 'screen-subtitle', 'Si skvelý staviteľ!'));

  const again = bigButton('Ďalší projekt', 'btn btn-primary');
  again.addEventListener('click', () => {
    playSuccess();
    actions.setState({
      ...actions.getState(),
      project: null,
      currentScreen: 'menu',
      milestoneIndex: 0,
      milestoneProgress: 0,
      obstaclesCleared: 0,
      pendingObstacle: false,
    });
    if (canvasScene) canvasScene.clearParticles();
    persistAndRefresh(actions);
  });
  screen.append(again);
  root.append(screen);

  speak('Projekt je hotový');
}

function persistAndRefresh(actions: GameActions): void {
  saveState(actions.getState());
  actions.refresh();
}
