/* eslint-disable @typescript-eslint/consistent-type-imports -- ambient .d.ts cannot use top-level imports alongside `declare module '*.astro'` */
declare module '*.astro' {
  const component: Parameters<import('astro/container').experimental_AstroContainer['renderToString']>[0];
  export default component;
}

interface Window {
  htmx?: typeof import('htmx.org').default;
}
