import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { database, initializeDatabase } from './database.js';
import { findFacet, findUsers, parseQuery } from './query.js';
import { seedDatabase } from './seed.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);

initializeDatabase();
const userCount = (database.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }).count;
if (userCount === 0) seedDatabase();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});
app.get('/api/users', (request, response) => {
  response.json(findUsers(parseQuery(request.query)));
});
app.get('/api/filters/hobbies', (request, response) => {
  response.json(findFacet(parseQuery(request.query), 'hobbies'));
});
app.get('/api/filters/nationalities', (request, response) => {
  response.json(findFacet(parseQuery(request.query), 'nationalities'));
});
app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found.' });
});

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: 'Internal server error.' });
};
app.use(errorHandler);

const closeDatabase = () => database.close();
process.once('SIGINT', closeDatabase);
process.once('SIGTERM', closeDatabase);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});