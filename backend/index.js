const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API端点

// 获取随机文本段落
app.get('/api/paragraphs/random', (req, res) => {
    const difficulty = req.query.difficulty;
    db.getRandomParagraph(difficulty, (err, paragraph) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!paragraph) {
            return res.status(404).json({ error: 'No paragraphs found' });
        }
        res.json(paragraph);
    });
});

// 保存用户分数
app.post('/api/scores', (req, res) => {
    const { userId, wpm, accuracy, timeTaken } = req.body;
    
    if (!userId || !wpm || !accuracy || !timeTaken) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    db.saveScore(userId, wpm, accuracy, timeTaken, (err) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ success: true, message: 'Score saved successfully' });
    });
});

// 获取用户最高分
app.get('/api/users/:userId/scores', (req, res) => {
    const userId = req.params.userId;
    const limit = req.query.limit || 10;
    
    db.getUserHighScores(userId, limit, (err, scores) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(scores);
    });
});

// 获取全局排行榜
app.get('/api/leaderboard', (req, res) => {
    const limit = req.query.limit || 10;
    
    db.getLeaderboard(limit, (err, leaderboard) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(leaderboard);
    });
});

// 用户注册
app.post('/api/users/register', (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // 简单的密码哈希（实际应用中应使用bcrypt等安全哈希）
    const hashedPassword = password; // 注意：这只是演示，实际应用需要加密
    
    db.registerUser(username, email, hashedPassword, (err) => {
        if (err) {
            if (err.code === 'SQLITE_CONSTRAINT') {
                return res.status(409).json({ error: 'Username or email already exists' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ success: true, message: 'User registered successfully' });
    });
});

// 用户登录
app.post('/api/users/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    db.loginUser(email, (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // 简单的密码验证（实际应用中应使用bcrypt等安全验证）
        if (user.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // 注意：实际应用中应返回JWT令牌
        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    });
});

// 健康检查端点
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// 优雅关闭
process.on('SIGINT', () => {
    db.db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});