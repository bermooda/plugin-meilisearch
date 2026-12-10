// Loaded with `node --import` by `npm test`. Outside a shop, `#/…` (the shop's
// `app/` folder) does not resolve: map it to the stand-ins under `test/app/`.
import { register } from 'node:module';

register('./resolve-app.js', import.meta.url);
