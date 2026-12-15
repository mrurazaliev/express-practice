import { readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';

const DB_PATH = path.join(import.meta.dirname, '..', 'db.json');
const TMP_PATH = DB_PATH + '.tmp';

export async function readNotes() {
  const text = await readFile(DB_PATH, 'utf8');
  return JSON.parse(text);
}

export async function writeNotes(notes) {
  await writeFile(TMP_PATH, JSON.stringify(notes, null, 2));
  await rename(TMP_PATH, DB_PATH);
}