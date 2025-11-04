const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 创建数据库连接
const dbPath = path.join(__dirname, 'typegame.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// 初始化数据库表
function initializeDatabase() {
    // 创建用户表
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating users table:', err.message);
    });

    // 创建游戏分数表
    db.run(`CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        wpm REAL NOT NULL,
        accuracy REAL NOT NULL,
        time_taken INTEGER NOT NULL,
        date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`, (err) => {
        if (err) console.error('Error creating scores table:', err.message);
    });

    // 创建文本段落表
    db.run(`CREATE TABLE IF NOT EXISTS paragraphs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        difficulty TEXT CHECK(difficulty IN ('easy', 'medium', 'hard')) NOT NULL
    )`, (err) => {
        if (err) console.error('Error creating paragraphs table:', err.message);
        else insertSampleParagraphs();
    });
}

// 插入示例文本段落
function insertSampleParagraphs() {
    const paragraphs = [
        { content: 'The quick brown fox jumps over the lazy dog. This is a classic typing test sentence.', difficulty: 'easy' },
        { content: 'Programming is the art of telling a computer what to do. It requires logic and creativity.', difficulty: 'medium' },
        { content: 'Cryptocurrency and blockchain technology are revolutionizing the financial industry with decentralized solutions.', difficulty: 'hard' },
        { content: 'Practice makes perfect. The more you type, the faster and more accurate you will become.', difficulty: 'easy' },
        { content: 'Artificial intelligence is transforming how we live, work, and interact with technology every day.', difficulty: 'medium' },
        { content: 'Quantum computing has the potential to solve complex problems that are practically impossible for classical computers.', difficulty: 'hard' }
    ];

    const stmt = db.prepare('INSERT OR IGNORE INTO paragraphs (content, difficulty) VALUES (?, ?)');
    paragraphs.forEach(paragraph => {
        stmt.run(paragraph.content, paragraph.difficulty, (err) => {
            if (err) console.error('Error inserting paragraph:', err.message);
        });
    });
    stmt.finalize();
}

// 导出数据库连接和常用方法
module.exports = {
    db,
    // 获取随机文本段落
    getRandomParagraph: (difficulty, callback) => {
        const query = difficulty 
            ? 'SELECT * FROM paragraphs WHERE difficulty = ? ORDER BY RANDOM() LIMIT 1'
            : 'SELECT * FROM paragraphs ORDER BY RANDOM() LIMIT 1';
        
        const params = difficulty ? [difficulty] : [];
        db.get(query, params, callback);
    },
    // 保存用户分数
    saveScore: (userId, wpm, accuracy, timeTaken, callback) => {
        const query = 'INSERT INTO scores (user_id, wpm, accuracy, time_taken) VALUES (?, ?, ?, ?)';
        db.run(query, [userId, wpm, accuracy, timeTaken], callback);
    },
    // 获取用户最高分
    getUserHighScores: (userId, limit, callback) => {
        const query = 'SELECT * FROM scores WHERE user_id = ? ORDER BY wpm DESC LIMIT ?';
        db.all(query, [userId, limit || 10], callback);
    },
    // 获取全局排行榜
    getLeaderboard: (limit, callback) => {
        const query = `
            SELECT s.*, u.username 
            FROM scores s 
            JOIN users u ON s.user_id = u.id 
            ORDER BY s.wpm DESC 
            LIMIT ?
        `;
        db.all(query, [limit || 10], callback);
    },
    // 用户注册
    registerUser: (username, email, password, callback) => {
        const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        db.run(query, [username, email, password], callback);
    },
    // 用户登录
    loginUser: (email, callback) => {
        const query = 'SELECT * FROM users WHERE email = ?';
        db.get(query, [email], callback);
    }
};