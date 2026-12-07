// Production build: clean dist/, copy static files, compile SCSS (compressed) and TypeScript,
// then write the 2026 page's no-JS copy from the compiled templates.
import { clean, copyStatic, run, sassArgs } from './shared.mjs';
import { prerender2026 } from './prerender-2026.mjs';

try {
  clean();
  copyStatic();
  await run('sass', [...sassArgs, '--style=compressed', '--no-source-map']);
  await run('tsc', ['--project', 'tsconfig.json']);
  await prerender2026();
  console.log('\nBuild complete → dist/');
} catch (error) {
  console.error(`\nBuild failed: ${error.message}`);
  process.exit(1);
}
