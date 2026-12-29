import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const clientDist = resolve('client/dist');
const serverPublic = resolve('server/public');

await rm(serverPublic, { recursive: true, force: true });
await mkdir(serverPublic, { recursive: true });
await cp(clientDist, serverPublic, { recursive: true });

console.log('Copied client build into server/public.');
