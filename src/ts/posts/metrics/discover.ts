import { initDefinitions } from './definitions.js';

/** Media 02: the stacked notes become tabs, and the rings follow the selected one. */
export function initDiscover(root: HTMLElement): void {
  const definitions = initDefinitions(root);
  const tablist = root.querySelector<HTMLElement>('[data-mx-tabs]');
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-mx-note]'));
  const rings = Array.from(root.querySelectorAll<HTMLElement>('[data-mx-ring]'));
  if (!tablist || panels.length === 0) return;
  const tabs: HTMLButtonElement[] = [];

  const select = (index: number): void => {
    definitions.close();
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    const key = panels[index].dataset.mxNote ?? '';
    rings.forEach((ring) => ring.classList.toggle('is-ring', (ring.dataset.mxRing ?? '').split(' ').includes(key)));
  };

  panels.forEach((panel, index) => {
    const heading = panel.querySelector<HTMLElement>('[data-mx-note-heading]');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'writing-control';
    tab.id = `${panel.id}-tab`;
    tab.textContent = heading?.textContent ?? '';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    heading?.remove();
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      let next: number;
      switch (event.key) {
        case 'ArrowRight': case 'ArrowDown': next = (index + 1) % panels.length; break;
        case 'ArrowLeft': case 'ArrowUp': next = (index + panels.length - 1) % panels.length; break;
        case 'Home': next = 0; break;
        case 'End': next = panels.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
    tabs.push(tab);
    tablist.append(tab);
  });
  tablist.hidden = false;
  select(0);
}
