// Interactive 01: the opening of 2026, in retrospect, on the Claude Design canvas and as it shipped.
// Without JS both pictures and both captions show, one under the other. With it they share one
// frame and cross-fade (at once with reduced motion; that's in the CSS), and the caption follows.

export function initCompare(root: HTMLElement): void {
  const versions = Array.from(root.querySelectorAll<HTMLElement>('[data-wx-version]'));
  const captions = Array.from(root.querySelectorAll<HTMLElement>('[data-wx-caption]'));
  const captionBox = root.querySelector<HTMLElement>('[data-wx-captions]');
  const controls = root.querySelector<HTMLElement>('[data-wx-controls]');
  const group = root.querySelector<HTMLElement>('[data-wx-buttons]');
  if (!controls || !group || !captionBox || versions.length < 2 || captions.length !== versions.length) return;

  let selected = -1;
  const buttons: HTMLButtonElement[] = [];
  const select = (index: number): void => {
    if (index === selected) return;
    selected = index;
    versions.forEach((version, i) => {
      const on = i === index;
      version.dataset.on = String(on);
      version.toggleAttribute('inert', !on);
      version.setAttribute('aria-hidden', String(!on));
    });
    captions.forEach((caption, i) => { caption.hidden = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  };

  versions.forEach((version, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'writing-control';
    button.textContent = version.dataset.wxVersion ?? '';
    button.addEventListener('click', () => select(index));
    buttons.push(button);
    group.append(button);
  });

  root.dataset.ready = '';
  controls.hidden = false;
  select(0);
  // Announced from here on, not for the first state.
  captionBox.setAttribute('aria-live', 'polite');
}
