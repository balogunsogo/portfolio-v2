import { initActivation } from './activation.js';
import { initDiscover } from './discover.js';
import { initLadder } from './ladder.js';
import { initOverview } from './overview.js';

document.querySelectorAll<HTMLElement>('[data-mx-overview]').forEach(initOverview);
document.querySelectorAll<HTMLElement>('[data-mx-activation]').forEach(initActivation);
document.querySelectorAll<HTMLElement>('[data-mx-ladder]').forEach(initLadder);
document.querySelectorAll<HTMLElement>('[data-mx-discover]').forEach(initDiscover);
