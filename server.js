const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// SQLite Database Setup
const db = new sqlite3.Database(path.join(__dirname, 'attendance.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database table if it doesn't exist
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idNumber INTEGER NOT NULL UNIQUE,
      firstName VARCHAR(100) NOT NULL,
      lastName VARCHAR(100) NOT NULL,
      course VARCHAR(100) DEFAULT '',
      yearLevel VARCHAR(50) NOT NULL,
      submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err.message);
    } else {
      console.log('Attendance table ready');
      // Ensure compatibility with older DBs: add 'course' column if missing
      db.all("PRAGMA table_info('attendance')", (err2, cols) => {
        if (err2) {
          console.error('Error checking table schema:', err2.message);
          return;
        }
        const hasCourse = cols && cols.some(c => c.name === 'course');
        if (!hasCourse) {
          db.run("ALTER TABLE attendance ADD COLUMN course VARCHAR(100) DEFAULT ''", (alterErr) => {
            if (alterErr) console.error('Error adding course column:', alterErr.message);
            else console.log("Added 'course' column to attendance table");
          });
        }
      });
    }
  });
}

// POST: Save attendance record
app.post('/api/attendance', (req, res) => {
  const { idNumber, firstName, lastName, yearLevel, course } = req.body;

  if (!idNumber || !firstName || !lastName || !course || !yearLevel) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(
    'INSERT INTO attendance (idNumber, firstName, lastName, course, yearLevel) VALUES (?, ?, ?, ?, ?)',
    [idNumber, firstName, lastName, course || '', yearLevel],
    function (err) {
      if (err) {
        console.error('Error inserting record:', err.message);
        return res.status(500).json({ error: 'Failed to save attendance' });
      }
      res.json({ success: true, id: this.lastID, message: 'Attendance recorded successfully' });
    }
  );
});

// GET: Retrieve all attendance records
app.get('/api/attendance', (req, res) => {
  db.all('SELECT * FROM attendance ORDER BY submittedAt DESC', (err, rows) => {
    if (err) {
      console.error('Error retrieving records:', err.message);
      return res.status(500).json({ error: 'Failed to retrieve attendance records' });
    }
    res.json(rows || []);
  });
});

// GET: Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Start server
app.listen(5000, "0.0.0.0", () =>
  console.log("Server running on http://192.168.161.224:5000")
);

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});

// GET: Retrieve single attendance record by ID
app.get('/api/attendance/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM attendance WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error retrieving record:', err.message);
      return res.status(500).json({ error: 'Failed to retrieve record' });
    }
    if (!row) return res.status(404).json({ error: 'Record not found' });
    res.json(row);
  });
});

// PUT: Update attendance record by ID
app.put('/api/attendance/:id', (req, res) => {
  const { id } = req.params;
  const { idNumber, firstName, lastName, course, yearLevel } = req.body;

  if (!idNumber || !firstName || !lastName || !course || !yearLevel) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(
    'UPDATE attendance SET idNumber = ?, firstName = ?, lastName = ?, course = ?, yearLevel = ? WHERE id = ?',
    [idNumber, firstName, lastName, course, yearLevel, id],
    function (err) {
      if (err) {
        console.error('Error updating record:', err.message);
        return res.status(500).json({ error: 'Failed to update record' });
      }
      if (this.changes === 0) return res.status(404).json({ error: 'Record not found' });
      res.json({ success: true, message: 'Attendance updated successfully' });
    }
  );
});

// DELETE: Remove an attendance record by ID
app.delete('/api/attendance/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM attendance WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting record:', err.message);
      return res.status(500).json({ error: 'Failed to delete record' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }
    res.json({ success: true, message: 'Record deleted successfully' });
  });
});



