
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.TIDB_HOST,
  port: Number(process.env.TIDB_PORT || 4000),
  user: process.env.TIDB_USER,
  password: process.env.TIDB_PASSWORD,
  database: process.env.TIDB_DATABASE || 'test',
  ssl: {
    minVersion: 'TLSv1.2'
  },
  waitForConnections: true,
  connectionLimit: 5
});

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, subject, message } = req.body || {};

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== 'string' || !message.trim()
  ) {
    return res.status(400).json({ error: 'Please complete the required fields correctly.' });
  }

  try {
    await pool.execute(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [
        name.trim(),
        email.trim(),
        typeof subject === 'string' ? subject.trim() : '',
        message.trim()
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Your message was sent successfully!'
    });
  } catch (error) {
    console.error('Contact form database error:', error.message);
    return res.status(500).json({
      error: 'Unable to send your message. Please try again later.'
    });
  }
};
