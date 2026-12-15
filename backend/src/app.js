import express from 'express';
import cors from 'cors';
import notesRouter from './routes/notes.routes.js';
import usersRouter from './routes/users.routes.js';

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use('/api/notes', notesRouter);
app.use('/api/users', usersRouter);

export default app;
