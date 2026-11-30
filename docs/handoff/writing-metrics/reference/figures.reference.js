// Metrics essay: the four figures' state and every string they show, as built on the canvas.
// Each *Vals(state, set) returns what the figure renders for a state; set(patch) is the state update.
// The canvas runtime bound these values to markup; port the rules, data and copy to TypeScript and
// update the static markup in figures.reference.html with DOM APIs (textContent, hidden, aria-*, classList).
// Runs in Node: `node figures.reference.js` prints the first and last state of each figure.

const tipper = (s, set) => (i) => ({ ['t' + i]: s.tip === i, ['x' + i]: String(s.tip === i), ['g' + i]: () => set({ tip: s.tip === i ? -1 : i }) });
const OVC = [["68", "All time"], ["7", "Last 30 days"], ["202", "All time"], ["55", "Last 30 days"], ["23.5%", "16 of 68 · current"], ["16", "52 without records"]];
function ovVals(s, set) {
  const tip = tipper(s, set), ring = (i) => (s.hl && (i === 1 || i === 3) ? ' is-ring' : '');
  const out = { rr: s.hl ? ' is-ring' : '', hlx: String(s.hl), hl: () => set({ hl: !s.hl, tip: -1 }), hlLabel: s.hl ? "Hide that" : "Show what the 30-day range changes" };
  OVC.forEach((c, i) => { out['k' + i] = c[0]; out['c' + i] = c[1]; out['r' + i] = ring(i); Object.assign(out, tip(i)); });
  return out;
}
const I1 = {"choices": ["The onboarding needs work", "People were just looking around", "It’s too early to say much"], "reply": ["Could be. But that assumes all 68 are real people who got stuck somewhere.", "Could be. But that assumes all 68 are real people in the first place.", "Maybe. But there’s a simpler question to answer first."], "branches": [["If they’re all genuine", "Then 23.5% is real, and I’d look at what happens after people sign up."], ["If some aren’t", "Then the rate is based on the wrong number, and I’d want to recount before reading anything into it."]], "more": "What if one more person added an application?", "less": "Back to the real numbers", "label": "The Activation card on 30 November 2026", "labelIf": "What if one more account added an application? This part isn’t real data."};
function i1Init() { return { pick: -1, checked: false, branch: -1, more: false }; }
function i1Vals(s, set) {
  const n = s.more ? 17 : 16, rest = 68 - n;
  return {
    barLabel: s.more ? I1.labelIf : I1.label,
    rate: s.more ? '25.0%' : '23.5%', of: `${n} of 68 accounts`, act: String(n), none: String(rest),
    units: Array.from({ length: 68 }, (_, i) => ({ c: i < n ? ' is-on' : '' })),
    unitsLabel: `${n} of 68 accounts activated; ${rest} have no application records. One square per account.`,
    ringNone: s.checked && !s.more ? ' is-ring' : '',
    choices: I1.choices.map((label, i) => ({ label, cls: s.pick === i ? ' is-on' : '', pressed: String(s.pick === i), go: () => set({ pick: i }) })),
    picked: s.pick >= 0, reply: s.pick >= 0 ? I1.reply[s.pick] : '', canCheck: s.pick >= 0 && !s.checked, check: () => set({ checked: true }),
    checked: s.checked,
    branches: I1.branches.map((b, i) => ({ label: b[0], cls: s.branch === i ? ' is-on' : '', pressed: String(s.branch === i), go: () => set({ branch: i }) })),
    branchOn: s.branch >= 0, branchSay: s.branch >= 0 ? I1.branches[s.branch][1] : '',
    moreOn: s.more, morePressed: String(s.more), moreLabel: s.more ? I1.less : I1.more, toggleMore: () => set({ more: !s.more }),
    reset: () => set(i1Init()), resetOff: s.pick < 0 && !s.more,
  };
}
const LAD = [{"name": "Total extraction attempts", "n": "74", "w": 100.0, "def": "Distinct attempt IDs observed by the API, including quota rejections. Invalid URLs are excluded.", "yes": "People are trying it. That’s 74 times someone gave it a job link while signed in.", "no": "How many people that was. The same person can try several links, and a retry counts again."}, {"name": "Successful / partial extractions", "n": "66", "w": 89.1891891891892, "def": "Attempts with a server-authoritative success or partial outcome. Metadata-only suggestions count as partial.", "yes": "Most attempts came back with something useful, even if it was only part of the job. 31 were full results and 35 were partial.", "no": "How much was filled in. A partial result counts here even if only a couple of details came back."}, {"name": "Applications created after extraction", "n": "59", "w": 79.72972972972973, "def": "Distinct attempts linked by the API to a successfully persisted application, including manual-only saves. At most one conversion per attempt and application.", "yes": "Most attempts ended with an application saved in JobTrackr.", "no": "Whether extraction did the work. Someone could have typed everything in by hand after trying it. It also isn’t a job application sent to an employer."}, {"name": "Saved with extracted values", "n": "53", "w": 71.62162162162163, "def": "This subset retains at least one extracted job-detail value.", "yes": "In 53 cases, the saved application kept at least one detail that extraction found. That’s the closest I get to knowing it was actually used.", "no": "How much of it was kept. One retained detail is enough to count."}, {"name": "Time saved", "n": "Not measured", "w": null, "def": "It doesn’t. There’s no time measure, and nothing from manual entry to compare against.", "yes": "Nothing yet. There’s no number for it.", "no": "Whether pasting a link is quicker than typing the details in. I don’t have anything to compare it with."}];
function ladVals(s, set) {
  const d = LAD[s.sel];
  return {
    rows: LAD.map((r, i) => ({ name: r.name, n: r.n, cls: (s.sel === i ? ' is-on' : '') + (r.w === null ? ' mx-ladder__row--none' : ''), pressed: String(s.sel === i),
      fill: r.w === null ? 'width: 0%' : `width: ${r.w.toFixed(3)}%`, go: () => set({ sel: i }) })),
    dName: d.name, dYes: d.yes, dNo: d.no, dDef: d.def,
  };
}
const DXN = [["nt", "Not tracked", "Search-to-save divides by the number of searches, and there aren’t any yet. So Insights shows Not tracked instead of 0%. It doesn’t mean nobody is saving jobs. There’s just nothing to measure against yet."], ["zero", "Zero searches", "Zero is a real count. No searches have been recorded since tracking started with this release. Anything before that was never counted, so this says nothing about how much Discover was used before."], ["one", "100% of one", "Saved-to-applied shows 100%, but that’s one job: someone saved it from Discover and later applied. It comes from application records, which is why it shows up with no searches recorded. One job isn’t a trend."]];
const DXC = [["0", "0 of 16 activated · small sample · 0 on 2+ days"], ["0", "0 reloads and revisits excluded"], ["Not tracked", "0 of 0 searches"], ["100.0%", "1 of 1 saved jobs · small sample"]];
function dxVals(s, set) {
  const tip = tipper(s, set), key = DXN[s.tab][0], on = (b) => (b ? ' is-ring' : '');
  const out = {
    r0: on(key === 'zero'), r1: on(key === 'zero'), r2: on(key === 'nt'), r3: on(key === 'one'), rst: on(key === 'zero'), rf: on(key === 'zero'), rs2: on(key === 'one'),
    tabs: DXN.map((n, i) => ({ label: n[1], cls: s.tab === i ? ' is-on' : '', sel: String(s.tab === i), go: () => set({ tab: i, tip: -1 }) })),
    note: DXN[s.tab][2],
  };
  DXC.forEach((c, i) => { out['k' + i] = c[0]; out['c' + i] = c[1]; Object.assign(out, tip(i)); });
  return out;
}

if (typeof module !== 'undefined' && require.main === module) {
  const noop = () => {};
  const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));
  console.log('Media 01', pick(ovVals({ hl: true, tip: -1 }, noop), ['k0', 'c0', 'k1', 'c1', 'k4', 'c4', 'r1', 'r3', 'rr', 'hlLabel']));
  const a = i1Vals(Object.assign(i1Init(), { pick: 2, checked: true, branch: 1, more: true }), noop);
  console.log('Interactive 01', pick(a, ['barLabel', 'rate', 'of', 'act', 'none', 'reply', 'branchSay', 'moreLabel']));
  console.log('Interactive 02', ladVals({ sel: 3 }, noop).dName, '|', ladVals({ sel: 3 }, noop).dYes);
  const d = dxVals({ tab: 2, tip: -1 }, noop);
  console.log('Media 02', pick(d, ['k0', 'c0', 'k2', 'c2', 'k3', 'c3', 'r3', 'rs2', 'note']));
}
