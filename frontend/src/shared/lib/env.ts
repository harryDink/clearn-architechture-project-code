import 'server-only';
import { parseServerEnv } from './env.schema';

export const env = parseServerEnv({ API_BASE_URL: process.env.API_BASE_URL });
