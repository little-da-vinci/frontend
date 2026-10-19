import type { APIRoute } from 'astro';
import { createAuth } from '../../../lib/auth';

export const prerender = false;

export const ALL: APIRoute = async (context) => {
  try {
    const currentAuth = createAuth(undefined, context.request);
    return await currentAuth.handler(context.request);
  } catch (error) {
    console.error('Better Auth handler error:', error);
    return new Response(JSON.stringify({ error: 'Internal Auth Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
