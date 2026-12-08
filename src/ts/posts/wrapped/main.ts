// "What If My Entire Year Had a Wrapped?": the essay's own figures. Media 01 uses the shared
// writing playback (main.ts, data-annotated-media); these three are this essay's only.
import { initCalendar } from './calendar.js';
import { initCompare } from './compare.js';
import { initMusic } from './music.js';

document.querySelectorAll<HTMLElement>('[data-wx-compare]').forEach(initCompare);
document.querySelectorAll<HTMLElement>('[data-wx-music]').forEach(initMusic);
document.querySelectorAll<HTMLElement>('[data-wx-calendar]').forEach(initCalendar);
