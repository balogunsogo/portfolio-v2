// Interactive 03: October and November from the calendar in 2026, in retrospect (ported from
// src/ts/2026/closing.ts). Moments are picked by click, so touch and keyboard work the same;
// previous / next step through every moment in date order and wrap. On desktop the details sit
// beside the months. Below 1024px the months stack and the details move under the month of the
// picked date, so they stay next to the finger.

interface Moment { month: number; whole: boolean; date: string; text: string; href: string; go: string }

export function initCalendar(root: HTMLElement): void {
  const data = root.querySelector<HTMLScriptElement>('[data-wx-moments]');
  const side = root.querySelector<HTMLElement>('[data-wx-side]');
  const detail = root.querySelector<HTMLElement>('[data-wx-detail]');
  const dateEl = root.querySelector<HTMLElement>('[data-wx-date]');
  const textEl = root.querySelector<HTMLElement>('[data-wx-text]');
  const link = root.querySelector<HTMLAnchorElement>('[data-wx-link]');
  const go = root.querySelector<HTMLElement>('[data-wx-go]');
  if (!data || !side || !detail || !dateEl || !textEl || !link || !go) return;
  let moments: Moment[];
  try { moments = JSON.parse(data.textContent ?? '') as Moment[]; } catch { return; }

  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wx-moment]'));
  const steps = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wx-step]'));
  const months = Array.from(root.querySelectorAll<HTMLElement>('[data-wx-month]'));
  const desktop = window.matchMedia('(min-width: 1024px)');
  let current = Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
  current = Number(buttons[current]?.dataset.wxMoment ?? 0);

  const place = (): void => {
    const focused = detail.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
    if (desktop.matches) {
      if (detail.parentElement !== side) side.append(detail);
    } else {
      const month = months.find((m) => Number(m.dataset.wxMonth) === moments[current].month);
      if (month && month.nextElementSibling !== detail) month.after(detail);
    }
    // Moving the panel drops focus in some browsers: put it back on the same button.
    if (focused && document.activeElement !== focused) focused.focus();
  };

  const pick = (k: number): void => {
    const j = (k + moments.length) % moments.length;
    if (j === current) return;
    current = j;
    const m = moments[j];
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.wxMoment) === j)));
    months.forEach((month) => { month.dataset.on = String(m.whole && Number(month.dataset.wxMonth) === m.month); });
    dateEl.textContent = m.date;
    textEl.textContent = m.text;
    link.href = m.href;
    go.textContent = m.go;
    place();
  };

  buttons.forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => pick(Number(b.dataset.wxMoment)));
  });
  steps.forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => pick(current + Number(b.dataset.wxStep)));
  });
  desktop.addEventListener('change', place);
  place();
}
