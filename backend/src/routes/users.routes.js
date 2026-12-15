import { Router } from 'express';
import { readUsers, writeUsers } from '../usersDb.js';

const router = Router();

function validate({ name, age, status }, { partial = false } = {}) {
  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') return 'name is required';
  }
  if (!partial || age !== undefined) {
    if (!Number.isInteger(age) || age < 0 || age > 150) return 'age must be an integer 0..150';
  }
  if (status !== undefined && typeof status !== 'boolean') return 'status must be boolean';
  return null;
}

router.get('/', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 10));
  const { name, status } = req.query;

  let users = await readUsers();

  if (name) {
    const s = name.toLowerCase();
    users = users.filter((u) => u.name.toLowerCase().includes(s));
  }
  if (status !== undefined) {
    const want = status === 'true';
    users = users.filter((u) => u.status === want);
  }

  users.sort((a, b) => b.id - a.id);

  const totalCount = users.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const data = users.slice((page - 1) * pageSize, page * pageSize);

  res.json({ data, page, pageSize, totalCount, totalPages });
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const users = await readUsers();
  const user = users.find((u) => u.id === id);

  if (!user) return res.status(404).json({ message: `User ${id} not found` });
  res.json(user);
});

router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ message: error });

  const users = await readUsers();
  const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  const user = {
    id,
    name: body.name.trim(),
    age: body.age,
    status: body.status ?? true,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  await writeUsers(users);
  res.status(201).json(user);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ message: error });

  const users = await readUsers();
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ message: `User ${id} not found` });

  user.name = body.name.trim();
  user.age = body.age;
  if (body.status !== undefined) user.status = body.status;

  await writeUsers(users);
  res.json(user);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const users = await readUsers();
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) return res.status(404).json({ message: `User ${id} not found` });

  users.splice(index, 1);
  await writeUsers(users);
  res.sendStatus(204);
});

export default router;
