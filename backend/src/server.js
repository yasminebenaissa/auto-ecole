require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorHandler');

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('JWT_SECRET et DATABASE_URL sont obligatoires : copiez .env.example vers .env.');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '3mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes'));

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API AutoEcole Pro sur http://localhost:${port}`));
