const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'tasks.json');

// ミドルウェア
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// タスクデータの初期化
function initializeTasks() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

// タスクの読み込み
function loadTasks() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// タスクの保存
function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// 全タスクの取得
app.get('/api/tasks', (req, res) => {
  const tasks = loadTasks();
  res.json(tasks);
});

// タスクの作成
app.post('/api/tasks', (req, res) => {
  const tasks = loadTasks();
  const newTask = {
    id: Date.now().toString(),
    title: req.body.title,
    description: req.body.description || '',
    completed: false,
    createdAt: new Date().toISOString(),
    priority: req.body.priority || 'medium'
  };
  tasks.push(newTask);
  saveTasks(tasks);
  res.status(201).json(newTask);
});

// タスクの更新
app.put('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const taskIndex = tasks.findIndex(t => t.id === req.params.id);
  
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'タスクが見つかりません' });
  }
  
  tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
  saveTasks(tasks);
  res.json(tasks[taskIndex]);
});

// タスクの削除
app.delete('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const filteredTasks = tasks.filter(t => t.id !== req.params.id);
  
  if (tasks.length === filteredTasks.length) {
    return res.status(404).json({ error: 'タスクが見つかりません' });
  }
  
  saveTasks(filteredTasks);
  res.status(204).send();
});

// サーバー起動
initializeTasks();
app.listen(PORT, () => {
  console.log(`サーバーが http://localhost:${PORT} で起動しました`);
});



