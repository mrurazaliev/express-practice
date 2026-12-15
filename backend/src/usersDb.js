import { readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';

const DB_PATH = path.join(import.meta.dirname, '..', 'users.json');
const TMP_PATH = DB_PATH + '.tmp';

export async function readUsers() {
  const text = await readFile(DB_PATH, 'utf8');
  return JSON.parse(text);
}

export async function writeUsers(users) {
  await writeFile(TMP_PATH, JSON.stringify(users, null, 2));
  await rename(TMP_PATH, DB_PATH);
}
