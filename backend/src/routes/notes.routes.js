import { Router } from 'express';
import { readNotes, writeNotes } from '../db.js';

const router = Router();

// GET /api/notes?done=true&q=milk&limit=2
router.get('/', async (req, res) => {
  const { done, q, limit } = req.query;
  let result = await readNotes();

  if (done !== undefined) {
    const want = done === 'true'; 
    result = result.filter((n) => n.done === want);
  }

  if (q) {
    const s = q.toLowerCase();
    result = result.filter((n) => n.title.toLowerCase().includes(s));
  }

  if (limit) result = result.slice(0, Number(limit));

  res.json(result);
});

//get/:id
router.get('/:id', async (req, res) => {
  const notes = await readNotes();
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ message: `Note ${id} not found` });
  }

  res.json(note);
});

//post 
router.post('/', async (req, res) => {
  const { title, body = '' } = req.body ;

  if (!title) {
    return res.status(400).json({ message: 'title is required' });
  }

  const notes = await readNotes();
  const nextId = notes.length ? Math.max(...notes.map((n) => n.id)) + 1 : 1;
  const note = { id: nextId, title, body, done: false };

  notes.push(note);
  await writeNotes(notes);

  res.status(201).json(note);
});

// PATCH /api/notes/2   body: { "done": true }
router.patch('/:id', async (req, res) => {
  const notes = await readNotes();                  
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);
  // ... проверка и изменения полей без изменений
  await writeNotes(notes);                         
  res.json(note);
});

// DELETE /api/notes/2
router.delete('/:id', async (req, res) => {
  const notes = await readNotes();                 
  const id = Number(req.params.id);
  const index = notes.findIndex((n) => n.id === id);
  // ... проверка без изменений
  notes.splice(index, 1);
  await writeNotes(notes);                          
  res.sendStatus(204);
});
export default router