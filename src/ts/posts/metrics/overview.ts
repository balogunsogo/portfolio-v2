import { initDefinitions } from './definitions.js';

const SHOW = 'Show what the 30-day range changes';
const HIDE = 'Hide that';

/** Media 01: outlines what the 30-day range affects. */
export function initOverview(root: HTMLElement): void {
  const definitions = initDefinitions(root);
  const toggle = root.querySelector<HTMLButtonElement>('[data-mx-range-toggle]');
  if (!toggle) return;
  const targets = root.querySelectorAll<HTMLElement>('[data-mx-range-target]');

  toggle.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true';
    definitions.close();
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? HIDE : SHOW;
    targets.forEach((target) => target.classList.toggle('is-ring', on));
  });
  toggle.hidden = false;
}
