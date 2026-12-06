let SUPABASE_URL = '';
let SUPABASE_KEY = '';

const headers = () => ({
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
});

async function init() {
    const res = await fetch('config.json');
    const cfg = await res.json();
    SUPABASE_URL = cfg.supabaseUrl;
    SUPABASE_KEY = cfg.supabaseAnonKey;

    await loadCategories();
    await loadTasks();
}

async function loadCategories() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/categories?select=*&order=id.asc`, { headers: headers() });
    const categories = await res.json();

    const taskSelect = document.getElementById('task-category');
    const filterSelect = document.getElementById('filter-category');

    taskSelect.innerHTML = '';
    filterSelect.innerHTML = '<option value="all">All Categories</option>';

    categories.forEach(cat => {
        taskSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
        filterSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

document.getElementById('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('category-name').value.trim();
    if (!name) return;

    await fetch(`${SUPABASE_URL}/rest/v1/categories`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ name })
    });

    document.getElementById('category-name').value = '';
    await loadCategories();
});

async function loadTasks() {
    const catFilter = document.getElementById('filter-category').value;
    const statusFilter = document.getElementById('filter-status').value;

    let url = `${SUPABASE_URL}/rest/v1/tasks?select=*,categories(name)&order=id.asc`;
    if (catFilter !== 'all') {
        url += `&category_id=eq.${catFilter}`;
    }
    if (statusFilter !== 'all') {
        url += `&completed=eq.${statusFilter}`;
    }

    const res = await fetch(url, { headers: headers() });
    const tasks = await res.json();
    renderTasks(tasks);
}

function renderTasks(tasks) {
    const list = document.getElementById('task-list');
    list.innerHTML = '';

    tasks.forEach(task => {
        const catName = task.categories ? task.categories.name : 'No category';
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'done' : ''}`;
        li.innerHTML = `
            <div>
                <span class="task-title"><strong>${task.title}</strong></span>
                <span class="badge">${catName}</span>
                <div style="font-size: 13px; color: #6b7280;">${task.description || ''}</div>
            </div>
            <div class="actions">
                <button onclick="toggleComplete(${task.id}, ${!task.completed})">
                    ${task.completed ? 'Undo' : 'Done'}
                </button>
                <button class="btn-secondary" onclick='startEdit(${JSON.stringify(task)})'>Edit</button>
                <button class="btn-danger" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}

document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('task-id').value;
    const payload = {
        title: document.getElementById('task-title').value.trim(),
        description: document.getElementById('task-desc').value.trim(),
        category_id: Number(document.getElementById('task-category').value)
    };

    if (id) {
        await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
            method: 'PATCH',
            headers: headers(),
            body: JSON.stringify(payload)
        });
    } else {
        await fetch(`${SUPABASE_URL}/rest/v1/tasks`, {
            method: 'POST',
            headers: headers(),
            body: JSON.stringify({ ...payload, completed: false })
        });
    }

    resetForm();
    await loadTasks();
});

async function toggleComplete(id, completed) {
    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({ completed })
    });
    await loadTasks();
}

async function deleteTask(id) {
    await fetch(`${SUPABASE_URL}/rest/v1/tasks?id=eq.${id}`, {
        method: 'DELETE',
        headers: headers()
    });
    await loadTasks();
}

function startEdit(task) {
    document.getElementById('form-title').textContent = 'Edit Task';
    document.getElementById('save-btn').textContent = 'Update Task';
    document.getElementById('cancel-edit').classList.remove('hidden');

    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-desc').value = task.description || '';
    if (task.category_id) {
        document.getElementById('task-category').value = task.category_id;
    }
}

function resetForm() {
    document.getElementById('form-title').textContent = 'Add New Task';
    document.getElementById('save-btn').textContent = 'Add Task';
    document.getElementById('cancel-edit').classList.add('hidden');
    document.getElementById('task-form').reset();
    document.getElementById('task-id').value = '';
}

document.getElementById('cancel-edit').addEventListener('click', resetForm);
document.getElementById('apply-filters').addEventListener('click', loadTasks);

init();