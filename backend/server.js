require('dotenv').config();
const express = require('express');
const cors = require('cors');

const hospitalsRouter = require('./routes/hospitals');
const reservationsRouter = require('./routes/reservations');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/hospitals', hospitalsRouter);
app.use('/api/reservations', reservationsRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'JeevanSetu API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`JeevanSetu API running on port ${PORT}`);
});

app.get('/', (req, res) => {
  res.send('JeevanSetu API is running 🚀')
})
