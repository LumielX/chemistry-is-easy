import { writeFileSync } from 'node:fs';
import { buildThemeCss } from '../lib/theme/css';

writeFileSync('styles/theme.generated.css', buildThemeCss());
console.log('gen: styles/theme.generated.css');
