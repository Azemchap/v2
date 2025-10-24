// State Management
let tasks = [];

// DOM Elements
const elements = {
    form: document.querySelector(".form"),
    taskInput: document.querySelector(".task_input"),
    taskList: document.querySelector(".task_list"),
    clearBtn: document.querySelector(".clear_list"),
    filterInput: document.querySelector(".filter")
};

// Initialize app
function init() {
    loadTasks();
    renderTasks();
    updateUI();
    attachEventListeners();
}

// Load tasks from storage
async function loadTasks() {
    try {
        const result = await window.storage.list('task:');
        if (result && result.keys) {
            tasks = await Promise.all(
                result.keys.map(async (key) => {
                    const data = await window.storage.get(key);
                    return data ? JSON.parse(data.value) : null;
                })
            );
            tasks = tasks.filter(task => task !== null);
        }
    } catch (error) {
        console.log('No existing tasks found');
        tasks = [];
    }
}

// Save task to storage
async function saveTask(task) {
    try {
        await window.storage.set(`task:${task.id}`, JSON.stringify(task));
    } catch (error) {
        console.error('Failed to save task:', error);
    }
}

// Delete task from storage
async function deleteTask(taskId) {
    try {
        await window.storage.delete(`task:${taskId}`);
    } catch (error) {
        console.error('Failed to delete task:', error);
    }
}

// Add new task
async function addTask(e) {
    e.preventDefault();

    const taskValue = elements.taskInput.value.trim();

    if (!taskValue) {
        alert("Please add a task");
        return;
    }

    const task = {
        id: Date.now(),
        text: taskValue
    };

    tasks.push(task);
    await saveTask(task);

    elements.taskInput.value = "";
    elements.filterInput.value = "";

    renderTasks();
    updateUI();
}

// Create task element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task_item';
    li.dataset.id = task.id;

    const textNode = document.createElement('span');
    textNode.className = 'task_text';
    textNode.textContent = task.text;

    const editBtn = document.createElement('button');
    editBtn.className = 'btn_edit';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', 'Edit task');

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn_delete';
    deleteBtn.textContent = 'X';
    deleteBtn.setAttribute('aria-label', 'Delete task');

    li.append(textNode, editBtn, deleteBtn);

    return li;
}

// Render all tasks
function renderTasks(filteredTasks = tasks) {
    elements.taskList.innerHTML = '';

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        elements.taskList.appendChild(taskElement);
    });
}

// Update task
async function updateTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newText = prompt("Update your task", task.text);

    if (newText && newText.trim()) {
        task.text = newText.trim();
        await saveTask(task);
        renderTasks();
    }
}

// Remove single task
async function removeTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    tasks = tasks.filter(t => t.id !== taskId);
    await deleteTask(taskId);

    renderTasks();
    updateUI();
}

// Clear all tasks
async function clearAllTasks() {
    if (!confirm("Are you sure you want to clear all tasks?")) return;

    try {
        await Promise.all(tasks.map(task => deleteTask(task.id)));
        tasks = [];
        renderTasks();
        updateUI();
    } catch (error) {
        console.error('Failed to clear tasks:', error);
    }
}

// Filter tasks
function filterTasks(searchText) {
    const query = searchText.toLowerCase().trim();

    if (!query) {
        renderTasks();
        return;
    }

    const filtered = tasks.filter(task =>
        task.text.toLowerCase().includes(query)
    );

    renderTasks(filtered);
}

// Update UI visibility
function updateUI() {
    const hasNoTasks = tasks.length === 0;

    elements.clearBtn.classList.toggle('hidden', hasNoTasks);
    elements.filterInput.classList.toggle('hidden', hasNoTasks);
}

// Handle task list clicks
function handleTaskListClick(e) {
    const target = e.target;
    const taskItem = target.closest('.task_item');

    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    if (target.classList.contains('btn_edit')) {
        updateTask(taskId);
    } else if (target.classList.contains('btn_delete')) {
        removeTask(taskId);
    }
}

// Attach event listeners
function attachEventListeners() {
    elements.form.addEventListener('submit', addTask);
    elements.taskList.addEventListener('click', handleTaskListClick);
    elements.clearBtn.addEventListener('click', clearAllTasks);
    elements.filterInput.addEventListener('input', (e) => filterTasks(e.target.value));
}

// Start the app
init();