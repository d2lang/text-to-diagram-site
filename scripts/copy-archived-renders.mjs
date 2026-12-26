// Preserve bookmarked image URLs without importing retired layouts into the app.
import { constants, copyFileSync, globSync } from 'node:fs';
import { basename, join } from 'node:path';

for (const file of globSync('src/examples/*/archive/*.svg')) {
  copyFileSync(
    file,
    join('out/_next/static/media', basename(file)),
    constants.COPYFILE_EXCL,
  );
}
