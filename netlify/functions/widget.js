// Netlify. Set GITHUB_TOKEN (no scopes) and, if you like, ALLOWED_USERS in the site settings.
import { handle } from '../../src/server.js';
export default (request) => handle(request, process.env);
export const config = { path: ['/api', '/api/:widget'] };
