/**
 * PetCare AI Platform - Backend Server
 * 宠物智能健康监测平台 - Node.js 后端服务
 */

const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// In-memory data store (replace with SQLite/MongoDB in production)
const dataStore = {
    users: new Map(),
    pets: new Map(),
    activities: new Map(),
    feeding: new Map(),
    healthRecords: new Map(),
    alerts: new Map(),
    devices: new Map()
};

// Sample data initialization
function initializeSampleData() {
    // Sample pets
    const pets = [
        {
            id: 'pet-001',
            name: 'Max',
            type: 'dog',
            breed: 'Golden Retriever',
            gender: 'male',
            age: '3岁2个月',
            weight: 28.5,
            avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=150&h=150&fit=crop',
            healthScore: 85,
            status: 'healthy',
            ownerId: 'user-001',
            createdAt: new Date().toISOString()
        },
        {
            id: 'pet-002',
            name: 'Luna',
            type: 'cat',
            breed: 'British Shorthair',
            gender: 'female',
            age: '2岁6个月',
            weight: 4.1,
            avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&h=150&fit=crop',
            healthScore: 92,
            status: 'very_healthy',
            ownerId: 'user-001',
            createdAt: new Date().toISOString()
        },
        {
            id: 'pet-003',
            name: 'Buddy',
            type: 'dog',
            breed: 'Labrador',
            gender: 'male',
            age: '5岁1个月',
            weight: 12.8,
            avatar: 'https://images.unsplash.com/photo-1560807707-8cc77767d783?w=150&h=150&fit=crop',
            healthScore: 72,
            status: 'attention_needed',
            ownerId: 'user-001',
            createdAt: new Date().toISOString()
        }
    ];

    pets.forEach(pet => dataStore.pets.set(pet.id, pet));

    // Sample activities (last 7 days)
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        pets.forEach(pet => {
            const activity = {
                id: uuidv4(),
                petId: pet.id,
                date: dateStr,
                steps: Math.floor(Math.random() * 5000) + 2000,
                distance: Math.floor(Math.random() * 3) + 1,
                duration: Math.floor(Math.random() * 60) + 30,
                calories: Math.floor(Math.random() * 300) + 150,
                sleep: Math.floor(Math.random() * 4) + 10,
                createdAt: new Date().toISOString()
            };
            dataStore.activities.set(activity.id, activity);
        });
    }

    // Sample weight records
    const weights = [
        { date: '2025-09-01', weight: 27.5 },
        { date: '2025-10-01', weight: 27.8 },
        { date: '2025-11-01', weight: 28.0 },
        { date: '2025-12-01', weight: 28.2 },
        { date: '2026-01-01', weight: 28.3 },
        { date: '2026-02-01', weight: 28.5 },
        { date: '2026-03-01', weight: 28.5 }
    ];
    dataStore.pets.get('pet-001').weightHistory = weights;

    const buddyWeights = [
        { date: '2025-09-01', weight: 11.5 },
        { date: '2025-10-01', weight: 11.8 },
        { date: '2025-11-01', weight: 12.0 },
        { date: '2025-12-01', weight: 12.3 },
        { date: '2026-01-01', weight: 12.5 },
        { date: '2026-02-01', weight: 12.6 },
        { date: '2026-03-01', weight: 12.8 }
    ];
    dataStore.pets.get('pet-003').weightHistory = buddyWeights;

    // Sample alerts
    const alerts = [
        {
            id: uuidv4(),
            petId: 'pet-003',
            type: 'weight_warning',
            level: 'high',
            title: 'Buddy 体重异常增加',
            message: '较上月增加 0.8kg，建议调整饮食',
            createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
            read: false
        },
        {
            id: uuidv4(),
            petId: 'pet-001',
            type: 'vaccine_reminder',
            level: 'medium',
            title: 'Max 疫苗接种提醒',
            message: '狂犬疫苗将于3天后到期',
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            read: false
        },
        {
            id: uuidv4(),
            petId: 'pet-002',
            type: 'health_check',
            level: 'low',
            title: 'Luna 健康检查完成',
            message: '本月体检各项指标正常',
            createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            read: true
        }
    ];
    alerts.forEach(alert => dataStore.alerts.set(alert.id, alert));

    // Sample devices
    const devices = [
        {
            id: 'dev-001',
            name: '智能喂食器 Pro',
            type: 'feeder',
            petId: 'pet-001',
            status: 'online',
            lastSync: new Date().toISOString(),
            battery: 85
        },
        {
            id: 'dev-002',
            name: 'GPS定位项圈',
            type: 'gps',
            petId: 'pet-001',
            status: 'online',
            lastSync: new Date().toISOString(),
            battery: 72
        },
        {
            id: 'dev-003',
            name: '智能饮水机',
            type: 'water',
            petId: 'pet-002',
            status: 'online',
            lastSync: new Date().toISOString(),
            battery: 95
        },
        {
            id: 'dev-004',
            name: '活动监测器',
            type: 'activity',
            petId: 'pet-003',
            status: 'offline',
            lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            battery: 15
        }
    ];
    devices.forEach(device => dataStore.devices.set(device.id, device));

    console.log('✅ Sample data initialized');
}

initializeSampleData();

// API Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: '1.0.0'
    });
});

// Get all pets
app.get('/api/pets', (req, res) => {
    const pets = Array.from(dataStore.pets.values());
    res.json({
        success: true,
        data: pets,
        total: pets.length
    });
});

// Get single pet
app.get('/api/pets/:id', (req, res) => {
    const pet = dataStore.pets.get(req.params.id);
    if (!pet) {
        return res.status(404).json({
            success: false,
            message: 'Pet not found'
        });
    }
    res.json({ success: true, data: pet });
});

// Create pet
app.post('/api/pets', (req, res) => {
    const pet = {
        id: uuidv4(),
        ...req.body,
        healthScore: 100,
        status: 'healthy',
        createdAt: new Date().toISOString()
    };
    dataStore.pets.set(pet.id, pet);
    res.status(201).json({ success: true, data: pet });
});

// Update pet
app.put('/api/pets/:id', (req, res) => {
    const pet = dataStore.pets.get(req.params.id);
    if (!pet) {
        return res.status(404).json({
            success: false,
            message: 'Pet not found'
        });
    }
    const updated = { ...pet, ...req.body };
    dataStore.pets.set(req.params.id, updated);
    res.json({ success: true, data: updated });
});

// Delete pet
app.delete('/api/pets/:id', (req, res) => {
    if (!dataStore.pets.has(req.params.id)) {
        return res.status(404).json({
            success: false,
            message: 'Pet not found'
        });
    }
    dataStore.pets.delete(req.params.id);
    res.json({ success: true, message: 'Pet deleted' });
});

// Get activities
app.get('/api/activities', (req, res) => {
    const { petId, startDate, endDate } = req.query;
    let activities = Array.from(dataStore.activities.values());

    if (petId) {
        activities = activities.filter(a => a.petId === petId);
    }
    if (startDate) {
        activities = activities.filter(a => a.date >= startDate);
    }
    if (endDate) {
        activities = activities.filter(a => a.date <= endDate);
    }

    res.json({ success: true, data: activities });
});

// Get activity summary
app.get('/api/activities/summary', (req, res) => {
    const { petId } = req.query;
    let activities = Array.from(dataStore.activities.values());

    if (petId) {
        activities = activities.filter(a => a.petId === petId);
    }

    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(a => a.date === today);
    const weekActivities = activities.slice(-7);

    const summary = {
        today: todayActivities.reduce((acc, a) => ({
            steps: acc.steps + a.steps,
            distance: acc.distance + a.distance,
            duration: acc.duration + a.duration,
            calories: acc.calories + a.calories
        }), { steps: 0, distance: 0, duration: 0, calories: 0 }),
        week: weekActivities.reduce((acc, a) => ({
            steps: acc.steps + a.steps,
            distance: acc.distance + a.distance,
            duration: acc.duration + a.duration,
            calories: acc.calories + a.calories
        }), { steps: 0, distance: 0, duration: 0, calories: 0 }),
        averageSleep: Math.round(weekActivities.reduce((acc, a) => acc + a.sleep, 0) / weekActivities.length)
    };

    res.json({ success: true, data: summary });
});

// Get alerts
app.get('/api/alerts', (req, res) => {
    const { petId, unreadOnly } = req.query;
    let alerts = Array.from(dataStore.alerts.values());

    if (petId) {
        alerts = alerts.filter(a => a.petId === petId);
    }
    if (unreadOnly === 'true') {
        alerts = alerts.filter(a => !a.read);
    }

    alerts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
        success: true,
        data: alerts,
        unreadCount: alerts.filter(a => !a.read).length
    });
});

// Mark alert as read
app.put('/api/alerts/:id/read', (req, res) => {
    const alert = dataStore.alerts.get(req.params.id);
    if (!alert) {
        return res.status(404).json({
            success: false,
            message: 'Alert not found'
        });
    }
    alert.read = true;
    dataStore.alerts.set(req.params.id, alert);
    res.json({ success: true, data: alert });
});

// Get devices
app.get('/api/devices', (req, res) => {
    const devices = Array.from(dataStore.devices.values());
    res.json({ success: true, data: devices });
});

// Get device status
app.get('/api/devices/:id/status', (req, res) => {
    const device = dataStore.devices.get(req.params.id);
    if (!device) {
        return res.status(404).json({
            success: false,
            message: 'Device not found'
        });
    }
    res.json({
        success: true,
        data: {
            status: device.status,
            battery: device.battery,
            lastSync: device.lastSync
        }
    });
});

// AI Behavior Analysis endpoint
app.post('/api/ai/analyze', (req, res) => {
    const { petId, behaviorData } = req.body;

    // Simulated AI analysis
    const analysis = {
        petId,
        timestamp: new Date().toISOString(),
        behaviors: [
            { type: 'sleeping', confidence: 0.92, duration: '2h 15m' },
            { type: 'playing', confidence: 0.87, duration: '45m' },
            { type: 'eating', confidence: 0.95, duration: '15m' },
            { type: 'resting', confidence: 0.78, duration: '1h 30m' }
        ],
        mood: 'happy',
        moodScore: 85,
        anomalies: [],
        recommendations: [
            '今日运动量适中，继续保持',
            '建议增加与主人的互动游戏时间',
            '饮水量稍低，注意补充水分'
        ]
    };

    // Simulate weight warning for Buddy
    if (petId === 'pet-003') {
        analysis.anomalies.push({
            type: 'weight_increase',
            severity: 'high',
            message: '体重较上月增加 0.8kg',
            recommendation: '建议减少零食摄入，增加运动量'
        });
    }

    res.json({ success: true, data: analysis });
});

// Health report generation
app.get('/api/reports/health', (req, res) => {
    const { petId, period } = req.query;
    const pet = dataStore.pets.get(petId);

    if (!pet) {
        return res.status(404).json({
            success: false,
            message: 'Pet not found'
        });
    }

    const report = {
        petId,
        petName: pet.name,
        period: period || 'weekly',
        generatedAt: new Date().toISOString(),
        summary: {
            healthScore: pet.healthScore,
            trend: pet.healthScore >= 80 ? 'improving' : 'stable',
            activityLevel: pet.healthScore >= 85 ? 'active' : 'moderate'
        },
        metrics: {
            averageSteps: 4500,
            averageSleep: 12,
            weightChange: pet.weightHistory ? pet.weightHistory[pet.weightHistory.length - 1].weight - pet.weightHistory[0].weight : 0
        },
        insights: [
            '本周活动量较上周增加 5%',
            '睡眠质量良好，保持 12 小时以上',
            '体重管理需持续关注'
        ],
        recommendations: [
            '继续维持当前的运动计划',
            '定期监测体重变化',
            '注意饮食营养均衡'
        ]
    };

    res.json({ success: true, data: report });
});

// WebSocket connection handling
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Send initial data
    socket.emit('init', {
        pets: Array.from(dataStore.pets.values()),
        alerts: Array.from(dataStore.alerts.values())
    });

    // Handle real-time activity updates
    socket.on('activity:update', (data) => {
        console.log('📊 Activity update:', data);
        io.emit('activity:changed', data);
    });

    // Handle device status updates
    socket.on('device:status', (data) => {
        console.log('📱 Device status:', data);
        io.emit('device:changed', data);
    });

    // Handle AI analysis requests
    socket.on('ai:analyze', async (data) => {
        console.log('🧠 AI analysis requested:', data);
        // Simulate AI processing
        setTimeout(() => {
            socket.emit('ai:result', {
                ...data,
                analyzedAt: new Date().toISOString(),
                mood: 'happy'
            });
        }, 1000);
    });

    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected:', socket.id);
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('❌ Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║                                                   ║
    ║   🐾 PetCare AI Platform Started Successfully    ║
    ║                                                   ║
    ║   Server: http://localhost:${PORT}                  ║
    ║   WebSocket: ws://localhost:${PORT}                  ║
    ║                                                   ║
    ║   API Endpoints:                                  ║
    ║   - GET  /api/health                              ║
    ║   - GET  /api/pets                                ║
    ║   - GET  /api/activities                          ║
    ║   - GET  /api/alerts                              ║
    ║   - GET  /api/devices                             ║
    ║   - POST /api/ai/analyze                          ║
    ║   - GET  /api/reports/health                     ║
    ║                                                   ║
    ╚═══════════════════════════════════════════════════╝
    `);
});

module.exports = { app, server, io };
