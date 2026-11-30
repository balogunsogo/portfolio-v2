// The KPI definition tooltips, ported from JobTrackr's MetricDefinition (81be301).

export interface Definitions {
  /** Closes whichever definition is open in this figure. */
  close: () => void;
}

export function initDefinitions(root: HTMLElement): Definitions {
  let closeOpen: (() => void) | null = null;

  root.querySelectorAll<HTMLButtonElement>('[data-mx-def]').forEach((button) => {
    const wrapper = button.parentElement;
    const tip = wrapper?.querySelector<HTMLElement>('[data-mx-tip]');
    if (!wrapper || !tip) return;

    const close = (): void => {
      tip.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-describedby');
      if (closeOpen === close) closeOpen = null;
    };
    const open = (): void => {
      if (closeOpen === close) return;
      closeOpen?.();
      closeOpen = close;
      tip.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-describedby', tip.id);
    };

    wrapper.addEventListener('mouseenter', open);
    wrapper.addEventListener('mouseleave', () => {
      if (!wrapper.contains(document.activeElement)) close();
    });
    wrapper.addEventListener('focusout', (event) => {
      if (!(event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget))) close();
    });
    button.addEventListener('focus', open);
    button.addEventListener('click', () => {
      // Safari doesn't focus a pressed button, and focus leaving is what closes it on touch.
      button.focus({ preventScroll: true });
      open();
    });
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    });
    button.hidden = false;
  });

  return { close: () => closeOpen?.() };
}
