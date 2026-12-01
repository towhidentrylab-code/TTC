import { cp, mkdir, rm } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'manus-routes.json']) await cp(file, `dist/${file}`);
await cp('public', 'dist/public', { recursive: true });
