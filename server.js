const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database
const db = new sqlite3.Database('./quiz.db');

// Create tables if they don't exist
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // User progress table
    db.run(`CREATE TABLE IF NOT EXISTS user_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        question_id INTEGER NOT NULL,
        answer TEXT,
        is_correct BOOLEAN,
        hint_used BOOLEAN DEFAULT 0,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id),
        UNIQUE(user_id, question_id)
    )`);

    // Quiz sessions table
    db.run(`CREATE TABLE IF NOT EXISTS quiz_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        categories TEXT,
        total_questions INTEGER,
        correct_answers INTEGER,
        completed_questions INTEGER,
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Routes

// Register endpoint
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user into database
        db.run(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword],
            function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({ error: 'Username or email already exists' });
                    }
                    return res.status(500).json({ error: 'Database error' });
                }

                // Create JWT token
                const token = jwt.sign(
                    { id: this.lastID, username, email },
                    JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.json({
                    token,
                    user: { id: this.lastID, username, email }
                });
            }
        );
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        db.get(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, username],
            async (err, user) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }

                if (!user) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }

                // Verify password
                const validPassword = await bcrypt.compare(password, user.password);
                if (!validPassword) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }

                // Create JWT token
                const token = jwt.sign(
                    { id: user.id, username: user.username, email: user.email },
                    JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.json({
                    token,
                    user: { 
                        id: user.id, 
                        username: user.username, 
                        email: user.email 
                    }
                });
            }
        );
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get user profile
app.get('/api/profile', authenticateToken, (req, res) => {
    db.get(
        `SELECT 
            u.username, 
            u.email, 
            u.created_at,
            COUNT(DISTINCT up.question_id) as total_answered,
            SUM(CASE WHEN up.is_correct = 1 THEN 1 ELSE 0 END) as correct_answers,
            COUNT(DISTINCT s.id) as total_sessions
        FROM users u
        LEFT JOIN user_progress up ON u.id = up.user_id
        LEFT JOIN quiz_sessions s ON u.id = s.user_id
        WHERE u.id = ?
        GROUP BY u.id`,
        [req.user.id],
        (err, profile) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(profile);
        }
    );
});

// Save quiz progress
app.post('/api/progress', authenticateToken, (req, res) => {
    const { questionId, answer, isCorrect, hintUsed } = req.body;

    db.run(
        `INSERT OR REPLACE INTO user_progress 
        (user_id, question_id, answer, is_correct, hint_used) 
        VALUES (?, ?, ?, ?, ?)`,
        [req.user.id, questionId, answer, isCorrect, hintUsed],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ success: true, id: this.lastID });
        }
    );
});

// Get user progress for specific questions
app.get('/api/progress/:questionId', authenticateToken, (req, res) => {
    db.get(
        'SELECT * FROM user_progress WHERE user_id = ? AND question_id = ?',
        [req.user.id, req.params.questionId],
        (err, progress) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(progress || {});
        }
    );
});

// Get all user progress
app.get('/api/progress', authenticateToken, (req, res) => {
    db.all(
        'SELECT * FROM user_progress WHERE user_id = ? ORDER BY completed_at DESC',
        [req.user.id],
        (err, progress) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(progress);
        }
    );
});

// Create new quiz session
app.post('/api/sessions', authenticateToken, (req, res) => {
    const { categories, totalQuestions } = req.body;

    db.run(
        `INSERT INTO quiz_sessions 
        (user_id, categories, total_questions, correct_answers, completed_questions) 
        VALUES (?, ?, ?, 0, 0)`,
        [req.user.id, JSON.stringify(categories), totalQuestions],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ success: true, sessionId: this.lastID });
        }
    );
});

// Update quiz session
app.put('/api/sessions/:id', authenticateToken, (req, res) => {
    const { correctAnswers, completedQuestions, isComplete } = req.body;
    
    let query = 'UPDATE quiz_sessions SET correct_answers = ?, completed_questions = ?';
    let params = [correctAnswers, completedQuestions];
    
    if (isComplete) {
        query += ', completed_at = CURRENT_TIMESTAMP';
    }
    
    query += ' WHERE id = ? AND user_id = ?';
    params.push(req.params.id, req.user.id);

    db.run(query, params, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true, changes: this.changes });
    });
});

// Get user's quiz sessions
app.get('/api/sessions', authenticateToken, (req, res) => {
    db.all(
        `SELECT * FROM quiz_sessions 
        WHERE user_id = ? 
        ORDER BY started_at DESC 
        LIMIT 20`,
        [req.user.id],
        (err, sessions) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(sessions);
        }
    );
});

// Get statistics
app.get('/api/stats', authenticateToken, (req, res) => {
    db.get(
        `SELECT 
            COUNT(DISTINCT question_id) as unique_questions_answered,
            SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as total_correct,
            COUNT(*) as total_attempts,
            ROUND(CAST(SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100, 2) as accuracy_percentage,
            SUM(CASE WHEN hint_used = 1 THEN 1 ELSE 0 END) as hints_used
        FROM user_progress 
        WHERE user_id = ?`,
        [req.user.id],
        (err, stats) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(stats);
        }
    );
});

// Get questions (protected route)
app.get('/api/questions', authenticateToken, (req, res) => {
    try {
        const questionsPath = path.join(__dirname, 'public', 'questions.json');
        const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));
        res.json(questions);
    } catch (error) {
        console.error('Error loading questions:', error);
        res.status(500).json({ error: 'Failed to load questions' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to access the application`);
});

module.exports = app;
