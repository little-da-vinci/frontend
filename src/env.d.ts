/* eslint-disable @typescript-eslint/consistent-type-imports -- ambient .d.ts cannot use top-level imports alongside `declare module '*.astro'` */
declare module '*.astro' {
  const component: Parameters<import('astro/container').experimental_AstroContainer['renderToString']>[0];
  export default component;
}

interface Window {
  htmx?: typeof import('htmx.org').default;
}

declare namespace App {
  interface Locals {
    session: import('@/features/auth').StaffSession | null;
    user: import('@/features/auth').StaffUser | null;
    ability: import('@/features/auth').AppAbility;
    authError: string | null;
  }
}
