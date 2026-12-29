import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const backendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const candidates = [path.join(backendDirectory, '.env'), path.join(backendDirectory, 'src', '.env')];
const envFile = candidates.find(existsSync);
if (envFile) dotenv.config({ path: envFile, override: false });
