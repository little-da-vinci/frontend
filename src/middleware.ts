import { defineMiddleware } from 'astro:middleware';
import { createGuestAbility, resolveMiddlewareSession } from '@/features/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered || context.url.pathname.startsWith('/api/auth/')) {
    context.locals.session = null;
    context.locals.user = null;
    context.locals.ability = createGuestAbility();
    context.locals.authError = null;
    return next();
  }

  const authState = await resolveMiddlewareSession(context.request);
  context.locals.session = authState.session;
  context.locals.user = authState.user;
  context.locals.ability = authState.ability;
  context.locals.authError = authState.authError;

  return next();
});
