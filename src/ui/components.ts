export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function bigButton(label: string, className = 'btn btn-primary'): HTMLButtonElement {
  const btn = el('button', className, label) as HTMLButtonElement;
  btn.type = 'button';
  return btn;
}

export function projectCard(
  emoji: string,
  name: string,
  completed: boolean,
  onClick: () => void
): HTMLButtonElement {
  const card = el('button', 'project-card') as HTMLButtonElement;
  card.type = 'button';
  const icon = el('span', 'card-emoji', emoji);
  const title = el('span', 'card-title', name);
  card.append(icon, title);
  if (completed) {
    const badge = el('span', 'card-badge', '✓');
    card.append(badge);
  }
  card.addEventListener('click', onClick);
  return card;
}

export function vehicleRow(
  emoji: string,
  name: string,
  price: number,
  owned: boolean,
  canAfford: boolean,
  onBuy: () => void
): HTMLElement {
  const row = el('div', `shop-row ${owned ? 'owned' : ''}`);
  row.innerHTML = `
    <span class="shop-emoji">${emoji}</span>
    <span class="shop-name">${name}</span>
    <span class="shop-price">${owned ? 'Máš' : `🪙 ${price}`}</span>
  `;
  if (!owned) {
    const btn = bigButton(canAfford ? 'Kúpiť' : 'Potrebujem mince', canAfford ? 'btn btn-buy' : 'btn btn-disabled');
    btn.disabled = !canAfford;
    btn.addEventListener('click', onBuy);
    row.append(btn);
  }
  return row;
}

export function updateCoinsDisplay(coins: number): void {
  const el = document.getElementById('coins-display');
  if (el) el.textContent = `🪙 ${coins}`;
}
