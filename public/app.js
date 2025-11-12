const API_BASE_URL = '/api/tasks';

let tasks = [];
let currentFilter = 'all';

// DOM要素の取得
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskPriority = document.getElementById('taskPriority');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');

// イベントリスナー
taskForm.addEventListener('submit', handleTaskSubmit);
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => handleFilterChange(btn.dataset.filter));
});

// 初期化
loadTasks();

// タスクの読み込み
async function loadTasks() {
    try {
        const response = await fetch(API_BASE_URL);
        tasks = await response.json();
        renderTasks();
    } catch (error) {
        console.error('タスクの読み込みに失敗しました:', error);
        taskList.innerHTML = '<div class="empty-state"><div class="empty-state-text">エラーが発生しました</div></div>';
    }
}

// タスクの作成
async function handleTaskSubmit(e) {
    e.preventDefault();
    
    const title = taskTitle.value.trim();
    if (!title) return;
    
    const newTask = {
        title: title,
        description: taskDescription.value.trim(),
        priority: taskPriority.value
    };
    
    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newTask)
        });
        
        if (response.ok) {
            taskTitle.value = '';
            taskDescription.value = '';
            taskPriority.value = 'medium';
            loadTasks();
        }
    } catch (error) {
        console.error('タスクの作成に失敗しました:', error);
        alert('タスクの作成に失敗しました');
    }
}

// タスクの更新
async function updateTask(taskId, updates) {
    try {
        const response = await fetch(`${API_BASE_URL}/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updates)
        });
        
        if (response.ok) {
            loadTasks();
        }
    } catch (error) {
        console.error('タスクの更新に失敗しました:', error);
        alert('タスクの更新に失敗しました');
    }
}

// タスクの削除
async function deleteTask(taskId) {
    if (!confirm('このタスクを削除しますか？')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${taskId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadTasks();
        }
    } catch (error) {
        console.error('タスクの削除に失敗しました:', error);
        alert('タスクの削除に失敗しました');
    }
}

// フィルター変更
function handleFilterChange(filter) {
    currentFilter = filter;
    
    // アクティブなボタンの更新
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
}

// タスクの表示
function renderTasks() {
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <div class="empty-state-text">
                    ${currentFilter === 'all' ? 'タスクがありません' : 
                      currentFilter === 'active' ? '未完了のタスクがありません' : 
                      '完了済みのタスクがありません'}
                </div>
            </div>
        `;
        return;
    }
    
    // 優先度順にソート（高 > 中 > 低）
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    filteredTasks.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    taskList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    
    // イベントリスナーの追加
    filteredTasks.forEach(task => {
        const checkbox = document.getElementById(`checkbox-${task.id}`);
        const deleteBtn = document.getElementById(`delete-${task.id}`);
        
        if (checkbox) {
            checkbox.addEventListener('change', () => {
                updateTask(task.id, { completed: checkbox.checked });
            });
        }
        
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
        }
    });
}

// タスクHTMLの生成
function createTaskHTML(task) {
    const priorityLabels = {
        low: '低',
        medium: '中',
        high: '高'
    };
    
    const priorityClasses = {
        low: 'priority-low',
        medium: 'priority-medium',
        high: 'priority-high'
    };
    
    const date = new Date(task.createdAt);
    const formattedDate = date.toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div class="task-header">
                <input 
                    type="checkbox" 
                    id="checkbox-${task.id}" 
                    class="task-checkbox"
                    ${task.completed ? 'checked' : ''}
                >
                <div class="task-content">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                </div>
            </div>
            <div class="task-footer">
                <div class="task-meta">
                    <span class="priority-badge ${priorityClasses[task.priority]}">
                        ${priorityLabels[task.priority]}優先度
                    </span>
                    <span class="task-date">${formattedDate}</span>
                </div>
                <div class="task-actions">
                    <button class="btn-icon btn-delete" id="delete-${task.id}">
                        削除
                    </button>
                </div>
            </div>
        </div>
    `;
}

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



