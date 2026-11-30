// Interactive 01. Every figure is the 30 November 2026 snapshot, except the labelled what-if.
const TOTAL = 68;
const REAL = { activated: 16, rate: '23.5%' };
const WHAT_IF = { activated: 17, rate: '25.0%' };

const LABEL = 'The Activation card on 30 November 2026';
const LABEL_WHAT_IF = 'What if one more account added an application? This part isn’t real data.';
const MORE = 'What if one more person added an application?';
const LESS = 'Back to the real numbers';
const REPLIES = [
  'Could be. But that assumes all 68 are real people who got stuck somewhere.',
  'Could be. But that assumes all 68 are real people in the first place.',
  'Maybe. But there’s a simpler question to answer first.',
];
const BRANCH_LINES = [
  'Then 23.5% is real, and I’d look at what happens after people sign up.',
  'Then the rate is based on the wrong number, and I’d want to recount before reading anything into it.',
];

interface State {
  choice: number;
  checked: boolean;
  branch: number;
  whatIf: boolean;
}

const start = (): State => ({ choice: -1, checked: false, branch: -1, whatIf: false });

export function initActivation(root: HTMLElement): void {
  const find = <T extends HTMLElement = HTMLElement>(hook: string): T => {
    const element = root.querySelector<T>(`[data-mx-${hook}]`);
    if (!element) throw new Error(`Activation figure: missing data-mx-${hook}`);
    return element;
  };
  const label = find('label');
  const reset = find<HTMLButtonElement>('reset');
  const rate = find('rate');
  const of = find('of');
  const activated = find('act');
  const none = find('none');
  const noneRow = find('none-row');
  const units = find('units');
  const unitsLabel = find('units-label');
  const question = find('question-step');
  const replyStep = find('reply-step');
  const reply = find('reply');
  const check = find<HTMLButtonElement>('check');
  const checkedStep = find('checked-step');
  const branchLine = find('branch-line');
  const whatIfStep = find('whatif-step');
  const whatIf = find<HTMLButtonElement>('whatif');
  const whatIfLine = find('whatif-line');
  const lists = find('lists');
  const choices = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mx-choice]'));
  const branches = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mx-branch]'));
  let state = start();

  const render = (): void => {
    const numbers = state.whatIf ? WHAT_IF : REAL;
    const rest = TOTAL - numbers.activated;
    label.textContent = state.whatIf ? LABEL_WHAT_IF : LABEL;
    rate.textContent = numbers.rate;
    of.textContent = `${numbers.activated} of ${TOTAL} accounts`;
    activated.textContent = String(numbers.activated);
    none.textContent = String(rest);
    Array.from(units.children).forEach((unit, i) => unit.classList.toggle('is-on', i < numbers.activated));
    unitsLabel.setAttribute('aria-label',
      `${numbers.activated} of ${TOTAL} accounts activated; ${rest} have no application records. One square per account.`);
    noneRow.classList.toggle('is-ring', state.checked && !state.whatIf);

    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === state.choice)));
    reply.textContent = REPLIES[state.choice] ?? '';
    replyStep.hidden = state.choice < 0;
    check.hidden = state.checked;

    checkedStep.hidden = !state.checked;
    branches.forEach((branch, i) => branch.setAttribute('aria-pressed', String(i === state.branch)));
    branchLine.textContent = BRANCH_LINES[state.branch] ?? '';
    branchLine.hidden = state.branch < 0;

    whatIfStep.hidden = !state.checked;
    whatIf.setAttribute('aria-pressed', String(state.whatIf));
    whatIf.textContent = state.whatIf ? LESS : MORE;
    whatIfLine.hidden = !state.whatIf;
    lists.hidden = !state.checked;

    reset.disabled = state.choice < 0 && !state.whatIf;
  };
  const set = (patch: Partial<State>): void => {
    state = { ...state, ...patch };
    render();
  };

  choices.forEach((button, choice) => button.addEventListener('click', () => set({ choice })));
  branches.forEach((button, branch) => button.addEventListener('click', () => set({ branch })));
  check.addEventListener('click', () => {
    set({ checked: true });
    branches[0]?.focus();
  });
  whatIf.addEventListener('click', () => set({ whatIf: !state.whatIf }));
  reset.addEventListener('click', () => {
    set(start());
    choices[0]?.focus();
  });

  question.hidden = false;
  reset.hidden = false;
  render();
}
