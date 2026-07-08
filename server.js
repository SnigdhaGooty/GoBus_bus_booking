const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3000;
const dataFile = path.join(__dirname, 'data', 'bookings.json');

app.use(express.json());
app.use(express.static(__dirname));

function ensureDataFile() {
  const dir = path.dirname(dataFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '[]');
  }
}

app.get('/api/bookings', (req, res) => {
  ensureDataFile();
  const bookings = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  res.json(bookings);
});

app.post('/api/bookings', (req, res) => {
  ensureDataFile();
  const bookings = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const booking = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  fs.writeFileSync(dataFile, JSON.stringify(bookings, null, 2));
  res.status(201).json(booking);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
