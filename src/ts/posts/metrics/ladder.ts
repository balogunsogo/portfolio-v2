/** Interactive 02: one measure at a time, from the details shipped in the page. */
export function initLadder(root: HTMLElement): void {
  const rows = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mx-row]'));
  const details = Array.from(root.querySelectorAll<HTMLElement>('[data-mx-detail]'));

  const select = (index: number): void => {
    rows.forEach((row, i) => row.setAttribute('aria-pressed', String(i === index)));
    details.forEach((detail, i) => { detail.hidden = i !== index; });
  };
  rows.forEach((row, index) => {
    row.addEventListener('click', () => select(index));
    row.disabled = false;
  });
  select(0);
}
