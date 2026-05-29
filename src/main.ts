import { loadState, saveState, type GameState } from './game/state';
import { renderScreen, type GameActions } from './ui/screens';
import { setSpeechMuted } from './audio/speech';
import { setSfxMuted } from './audio/sfx';

const MUTE_KEY = 'construction-kids-mute';

let state: GameState = loadState();

function isMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === '1';
}

function setMuted(muted: boolean): void {
  localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  setSpeechMuted(muted);
  setSfxMuted(muted);
  const btn = document.getElementById('mute-btn');
  if (btn) btn.textContent = muted ? '🔇' : '🔊';
}

const root = document.getElementById('screen-root');
if (!root) throw new Error('#screen-root not found');

const actions: GameActions = {
  getState: () => state,
  setState: (s) => {
    state = s;
  },
  navigate: (screen) => {
    state = { ...state, currentScreen: screen };
    saveState(state);
    render();
  },
  refresh: () => render(),
};

function render(): void {
  renderScreen(root, actions);
}

const muteBtn = document.getElementById('mute-btn');
if (muteBtn) {
  setMuted(isMuted());
  muteBtn.addEventListener('click', () => {
    const next = !isMuted();
    setMuted(next);
  });
}

render();
