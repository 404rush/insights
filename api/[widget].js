// Vercel. Set GITHUB_TOKEN (no scopes) and, if you like, ALLOWED_USERS in the project settings.
import { handle } from '../src/server.js';
export const GET = (request) => handle(request, process.env);
