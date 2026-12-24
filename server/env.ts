import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({
  path: path.resolve(__dirname, __dirname.endsWith('dist') ? '../../.env' : '../.env'),
});
