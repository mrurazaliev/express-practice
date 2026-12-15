const API = 'http://localhost:4000/api/notes';

export async function getNotes() {
  const res = await fetch(API);
  if (!res.ok) throw new Error('Failed to load notes');
  return res.json();
}

export async function createNote(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create note');
  return res.json();
}
export async function deleteNote(id) {
  const res = await fetch(`${API}/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to delete note');
  return res.json();
}