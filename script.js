// 全局变量
let tasks = [];
let editingTaskId = null;
let currentTab = 'all';

// DOM 元素
const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const notification = document.getElementById('notification');
const notificationTitle = document.getElementById('notification-title');
const notificationMessage = document.getElementById('notification-message');

// 初始化应用
function initApp() {
    // 从本地存储加载数据
    loadData();
    
    // 渲染任务和统计
    renderTasks();
    updateStats();
    updateTabCounts();
    
    // 设置事件监听器
    setupEventListeners();
}

// 从本地存储加载数据
function loadData() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// 保存数据到本地存储
function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 设置事件监听器
function setupEventListeners() {
    // 任务相关事件
    document.getElementById('add-task-btn').addEventListener('click', () => {
        editingTaskId = null;
        resetTaskForm();
        taskForm.classList.add('active');
    });
    
    document.getElementById('save-task-btn').addEventListener('click', saveTask);
    document.getElementById('cancel-task-btn').addEventListener('click', () => {
        taskForm.classList.remove('active');
    });
    
    // 标签页切换事件
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除所有标签页的活动状态
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            // 添加当前标签页的活动状态
            btn.classList.add('active');
            // 更新当前标签页
            currentTab = btn.dataset.tab;
            // 重新渲染任务
            renderTasks();
        });
    });
    
    // 通知关闭事件
    document.getElementById('close-notification').addEventListener('click', () => {
        notification.classList.remove('active');
    });
}

// 重置任务表单
function resetTaskForm() {
    document.getElementById('task-title').value = '';
    document.getElementById('task-description').value = '';
    document.getElementById('task-due-date').value = '';
    document.getElementById('task-status').value = '';
    document.getElementById('task-priority').value = '';
}

// 保存任务
function saveTask() {
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
    const dueDate = document.getElementById('task-due-date').value;
    const status = document.getElementById('task-status').value;
    const priority = document.getElementById('task-priority').value;
    
    if (!title || !dueDate || !status || !priority) {
        showNotification('错误', '请填写所有必填字段');
        return;
    }
    
    if (editingTaskId) {
        // 更新现有任务
        const taskIndex = tasks.findIndex(task => task.id === editingTaskId);
        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title,
                description,
                dueDate,
                status,
                priority
            };
            showNotification('成功', '任务已更新');
        }
    } else {
        // 创建新任务
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            dueDate,
            status,
            priority,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        showNotification('成功', '任务已添加');
    }
    
    saveData();
    renderTasks();
    updateStats();
    updateTabCounts();
    taskForm.classList.remove('active');
}

// 渲染任务列表
function renderTasks() {
    // 根据当前标签页过滤任务
    let filteredTasks = tasks;
    if (currentTab !== 'all') {
        filteredTasks = tasks.filter(task => task.status === currentTab);
    }
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 3H5C3.89543 3 3 3.89543 3 5V21C3 22.1046 3.89543 23 5 23H19C20.1046 23 21 22.1046 21 21V9L15 3H9Z" stroke="#ddd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M9 3V9H15V3" stroke="#ddd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M9 13H15" stroke="#ddd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M9 17H15" stroke="#ddd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>暂无事务</p>
                <p>点击"新建事务"按钮添加您的第一个任务</p>
            </div>
        `;
        return;
    }
    
    // 按截止日期排序
    const sortedTasks = [...filteredTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    
    taskList.innerHTML = sortedTasks.map(task => `
        <div class="task-item ${task.status} ${task.priority}">
            <h3>${task.title}</h3>
            ${task.description ? `<p>${task.description}</p>` : ''}
            <div class="task-meta">
                <div>
                    <span>截止: ${formatDateTime(task.dueDate)}</span>
                    <span style="margin-left: 15px;">状态: ${getStatusText(task.status)}</span>
                    <span style="margin-left: 15px;">优先级: ${getPriorityText(task.priority)}</span>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="editTask('${task.id}')">编辑</button>
                    <button class="delete-btn" onclick="deleteTask('${task.id}')">删除</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 编辑任务
function editTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        editingTaskId = id;
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description;
        document.getElementById('task-due-date').value = task.dueDate;
        document.getElementById('task-status').value = task.status;
        document.getElementById('task-priority').value = task.priority;
        taskForm.classList.add('active');
    }
}

// 删除任务
function deleteTask(id) {
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== id);
        saveData();
        renderTasks();
        updateStats();
        updateTabCounts();
        showNotification('成功', '任务已删除');
    }
}

// 更新统计信息
function updateStats() {
    const totalCount = tasks.length;
    const pendingCount = tasks.filter(task => task.status === 'pending').length;
    const inProgressCount = tasks.filter(task => task.status === 'in-progress').length;
    const completedCount = tasks.filter(task => task.status === 'completed').length;
    const urgentCount = tasks.filter(task => task.priority === 'urgent').length;
    
    document.getElementById('total-count').textContent = totalCount;
    document.getElementById('pending-count').textContent = pendingCount;
    document.getElementById('in-progress-count').textContent = inProgressCount;
    document.getElementById('completed-count').textContent = completedCount;
    document.getElementById('urgent-count').textContent = urgentCount;
}

// 更新标签页计数
function updateTabCounts() {
    const totalCount = tasks.length;
    const pendingCount = tasks.filter(task => task.status === 'pending').length;
    const inProgressCount = tasks.filter(task => task.status === 'in-progress').length;
    const completedCount = tasks.filter(task => task.status === 'completed').length;
    
    document.querySelector('[data-tab="all"]').textContent = `全部(${totalCount})`;
    document.querySelector('[data-tab="pending"]').textContent = `待处理(${pendingCount})`;
    document.querySelector('[data-tab="in-progress"]').textContent = `进行中(${inProgressCount})`;
    document.querySelector('[data-tab="completed"]').textContent = `已完成(${completedCount})`;
}

// 显示通知
function showNotification(title, message) {
    notificationTitle.textContent = title;
    notificationMessage.textContent = message;
    notification.classList.add('active');
    
    // 5秒后自动关闭
    setTimeout(() => {
        notification.classList.remove('active');
    }, 5000);
}

// 格式化日期时间
function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        pending: '待处理',
        'in-progress': '进行中',
        completed: '已完成'
    };
    return statusMap[status] || status;
}

// 获取优先级文本
function getPriorityText(priority) {
    const priorityMap = {
        low: '低',
        medium: '中',
        high: '高',
        urgent: '紧急'
    };
    return priorityMap[priority] || priority;
}

// 重置任务表单
function resetTaskForm() {
    document.getElementById('task-title').value = '';
    document.getElementById('task-description').value = '';
    document.getElementById('task-due-date').value = '';
    document.getElementById('task-status').value = '';
    document.getElementById('task-priority').value = '';
}

// 初始化应用
window.addEventListener('DOMContentLoaded', initApp);

// 导出一些函数供外部调用（如果需要）
window.app = {
    init: initApp,
    showNotification: showNotification
};