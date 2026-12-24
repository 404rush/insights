import { handle } from '../src/server.js';
export const GET = (request) => handle(request, process.env);
