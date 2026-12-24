// Cloudflare Workers. Add the token with: npx wrangler secret put GITHUB_TOKEN
import { handle } from './src/server.js';
export default { fetch: (request, env) => (new URL(request.url).pathname.startsWith('/api') ? handle(request, env) : env.ASSETS.fetch(request)) };
