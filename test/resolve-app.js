// Module resolve hook: `#/core/search/index.server` (with or without `.js`)
// resolves to `test/app/core/search/index.server.js`.

const APP = new URL('./app/', import.meta.url);

/** @type {import('node:module').ResolveHook} */
export async function resolve(specifier, context, nextResolve) {
  if (!specifier.startsWith('#/')) return nextResolve(specifier, context);
  const path = specifier.slice(2).replace(/\.js$/, '');
  return { url: new URL(`${path}.js`, APP).href, shortCircuit: true };
}
