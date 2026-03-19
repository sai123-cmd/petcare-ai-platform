/**
 * PetCare AI Platform - Frontend JavaScript
 * 宠物智能健康监测平台 - 前端交互逻辑
 */

// Global state
let currentPage = 'dashboard';
let socket = null;
let activityChart = null;
let weightChart = null;

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCharts();
    initSocket();
    initModal();
    loadNotifications();
});

// Navigation handling
function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
}

function navigateTo(page) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Show/hide pages
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    currentPage = page;

    // Update page title
    const titles = {
        dashboard: '健康概览',
        pets: '我的宠物',
        activity: '活动监测',
        feeding: '饮食管理',
        behavior: 'AI行为分析',
        health: '健康报告',
        vet: '兽医预约',
        devices: '智能设备',
        settings: '设置'
    };
    document.querySelector('#page-dashboard h2, #page-pets h2, #page-activity h2, #page-feeding h2, #page-behavior h2, #page-health h2, #page-vet h2, #page-devices h2, #page-settings h2').textContent = titles[page] || '健康概览';
}

// Charts initialization
function initCharts() {
    initActivityChart();
    initWeightChart();
}

function initActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;

    const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Max',
                data: [4500, 5200, 4800, 3900, 5100, 6200, 5500],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Luna',
                data: [3200, 3500, 3100, 3400, 3800, 3200, 3600],
                borderColor: '#f093fb',
                backgroundColor: 'rgba(240, 147, 251, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Buddy',
                data: [2800, 3200, 2900, 2500, 3100, 2800, 2400],
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                tension: 0.4,
                fill: true
            }
        ]
    };

    activityChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function initWeightChart() {
    const ctx = document.getElementById('weightChart');
    if (!ctx) return;

    const labels = ['9月', '10月', '11月', '12月', '1月', '2月', '3月'];
    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Max (kg)',
                data: [27.5, 27.8, 28.0, 28.2, 28.3, 28.5, 28.5],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Buddy (kg)',
                data: [11.5, 11.8, 12.0, 12.3, 12.5, 12.6, 12.8],
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                tension: 0.4,
                fill: true
            }
        ]
    };

    weightChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 10,
                    max: 30,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// WebSocket connection
function initSocket() {
    // socket = io('http://localhost:3000');
    
    // socket.on('connect', () => {
    //     console.log('🔌 Connected to PetCare AI server');
    // });

    // socket.on('activity:changed', (data) => {
    //     console.log('📊 Activity changed:', data);
    //     // Update UI with new activity data
    // });

    // socket.on('device:changed', (data) => {
    //     console.log('📱 Device changed:', data);
    //     // Update device status in UI
    // });

    // socket.on('alerts:new', (alert) => {
    //     showAlert(alert);
    // });
}

// Modal handling
function initModal() {
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function showAddPetModal() {
    document.getElementById('addPetModal').classList.add('active');
}

function closeAddPetModal() {
    document.getElementById('addPetModal').classList.remove('active');
}

function showNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.style.transform = 'translateX(0)';
}

function closeNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.style.transform = 'translateX(100%)';
}

// Sidebar toggle (mobile)
function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

// Pet detail view
function showPetDetail(petId) {
    console.log('Showing detail for pet:', petId);
    // Navigate to detail page or show modal
    navigateTo('activity');
}

// Notification handling
function loadNotifications() {
    // In production, fetch from API
    const notifications = [
        { id: 1, type: 'warning', message: 'Buddy体重异常增加', time: '10分钟前', read: false },
        { id: 2, type: 'info', message: 'Max疫苗接种提醒', time: '30分钟前', read: false },
        { id: 3, type: 'success', message: 'Luna健康检查完成', time: '昨天', read: true }
    ];

    // Update notification badge
    const unreadCount = notifications.filter(n => !n.read).length;
    const badge = document.querySelector('.alert-badge');
    if (badge) {
        badge.textContent = unreadCount;
    }
}

// Alert display
function showAlert(alert) {
    // Show toast notification
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 p-4 rounded-xl shadow-lg z-50 animate-slide-in ${
        alert.level === 'high' ? 'bg-red-500 text-white' :
        alert.level === 'medium' ? 'bg-orange-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    toast.innerHTML = `
        <div class="flex items-center space-x-3">
            <span>${alert.level === 'high' ? '⚠️' : alert.level === 'medium' ? '📢' : 'ℹ️'}</span>
            <div>
                <p class="font-semibold">${alert.title}</p>
                <p class="text-sm opacity-90">${alert.message}</p>
            </div>
        </div>
    `;
    document.body.appendChild(toast);

    // Remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// API calls
async function fetchPets() {
    try {
        const response = await fetch('/api/pets');
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
    } catch (error) {
        console.error('Failed to fetch pets:', error);
    }
    return [];
}

async function fetchAlerts() {
    try {
        const response = await fetch('/api/alerts?unreadOnly=true');
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
    } catch (error) {
        console.error('Failed to fetch alerts:', error);
    }
    return [];
}

async function analyzeBehavior(petId, behaviorData) {
    try {
        const response = await fetch('/api/ai/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ petId, behaviorData })
        });
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
    } catch (error) {
        console.error('Failed to analyze behavior:', error);
    }
    return null;
}

// Real-time updates simulation
setInterval(() => {
    // Simulate real-time activity updates
    const statuses = ['active', 'resting', 'sleeping', 'eating'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    // In production, this would come from WebSocket
}, 30000);

// Export functions for testing
window.PetCareApp = {
    navigateTo,
    showAddPetModal,
    closeAddPetModal,
    showNotifications,
    closeNotifications,
    toggleSidebar,
    showPetDetail,
    fetchPets,
    fetchAlerts,
    analyzeBehavior
};
