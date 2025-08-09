const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const dueDateInput = document.getElementById('due-date-input');
const searchInput = document.getElementById('search-input');
const todoTableBody = document.getElementById('todo-table-body');
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');
const deleteAllBtn = document.getElementById('delete-all-btn');
const noTasksMessage = document.getElementById('no-tasks-message');
const filterBtn = document.getElementById('filter-btn');
const sortBtn = document.getElementById('sort-btn');

let tasks = [];
let currentFilter = 'all'; // 'all', 'completed', 'pending'
let currentSort = 'none'; // 'none', 'asc', 'desc'

// Memuat tugas dari Local Storage saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    renderTasks();
    updateStats();
});

// Menambahkan event listener untuk form
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskText = todoInput.value.trim();
    const dueDate = dueDateInput.value;
    if (taskText !== '') {
        const newTask = {
            id: Date.now(),
            text: taskText,
            dueDate: dueDate,
            completed: false
        };
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        updateStats();
        todoInput.value = '';
        dueDateInput.value = '';
    }
});

// Event listener untuk tombol Hapus Semua
deleteAllBtn.addEventListener('click', () => {
    // NOTE: `confirm` diganti dengan pesan di konsol karena alert tidak berfungsi di lingkungan ini.
    // Di aplikasi nyata, Anda bisa menggunakan modal kustom.
    console.log('Apakah Anda yakin ingin menghapus semua tugas?');
    if (confirm('Apakah Anda yakin ingin menghapus semua tugas?')) {
        tasks = [];
        saveTasks();
        renderTasks();
        updateStats();
    }
});

// Event listener untuk pencarian
searchInput.addEventListener('input', renderTasks);

// Event listener untuk filter
filterBtn.addEventListener('click', () => {
    currentFilter = currentFilter === 'all' ? 'completed' : (currentFilter === 'completed' ? 'pending' : 'all');
    filterBtn.textContent = currentFilter === 'all' ? 'MENYARING' : (currentFilter === 'completed' ? 'SELESAI' : 'TERTUNDA');
    renderTasks();
});

// Event listener untuk sort
sortBtn.addEventListener('click', () => {
    currentSort = currentSort === 'asc' ? 'desc' : 'asc';
    sortBtn.textContent = currentSort === 'asc' ? 'MENYORTIR (A-Z)' : 'MENYORTIR (Z-A)';
    renderTasks();
});

// Fungsi utama untuk merender tugas ke dalam tabel
function renderTasks() {
    // Mengatur pesan jika tidak ada tugas
    if (tasks.length === 0) {
        noTasksMessage.style.display = 'table-row';
    } else {
        noTasksMessage.style.display = 'none';
    }

    // Menerapkan filter
    let filteredTasks = tasks.filter(task => {
        if (currentFilter === 'completed') return task.completed;
        if (currentFilter === 'pending') return !task.completed;
        return true;
    });

    // Menerapkan pencarian
    const searchTerm = searchInput.value.toLowerCase();
    filteredTasks = filteredTasks.filter(task => task.text.toLowerCase().includes(searchTerm));

    // Menerapkan pengurutan (sort)
    if (currentSort === 'asc') {
        filteredTasks.sort((a, b) => a.text.localeCompare(b.text));
    } else if (currentSort === 'desc') {
        filteredTasks.sort((a, b) => b.text.localeCompare(a.text));
    }

    // Membersihkan tabel sebelum merender ulang
    todoTableBody.querySelectorAll('.task-row').forEach(row => row.remove());

    // Mengisi tabel dengan tugas yang sudah difilter dan diurutkan
    filteredTasks.forEach(task => {
        const tr = document.createElement('tr');
        tr.classList.add('task-row', 'transition-colors', 'hover:bg-gray-800');
        if (task.completed) {
            tr.classList.add('completed');
        }

        // Kolom Tugas
        const taskTd = document.createElement('td');
        taskTd.textContent = task.text;
        taskTd.classList.add('p-4', 'truncate', 'max-w-xs');

        // Kolom Tenggat Waktu
        const dueDateTd = document.createElement('td');
        dueDateTd.textContent = task.dueDate || '-';
        dueDateTd.classList.add('p-4');

        // Kolom Status (tombol)
        const statusTd = document.createElement('td');
        statusTd.classList.add('p-4');
        const statusBtn = document.createElement('button');
        statusBtn.innerHTML = task.completed
            ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
               </svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
               </svg>`;
        statusBtn.classList.add('action-btn');
        statusBtn.addEventListener('click', () => toggleTaskStatus(task.id));
        statusTd.appendChild(statusBtn);

        // Kolom Tindakan (tombol hapus)
        const actionTd = document.createElement('td');
        actionTd.classList.add('p-4');
        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-500 hover:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                               </svg>`;
        deleteBtn.classList.add('action-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        actionTd.appendChild(deleteBtn);

        tr.appendChild(taskTd);
        tr.appendChild(dueDateTd);
        tr.appendChild(statusTd);
        tr.appendChild(actionTd);
        todoTableBody.appendChild(tr);
    });

    updateStats();
}

// Fungsi untuk memperbarui statistik tugas
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
}

// Fungsi untuk menyimpan tugas ke Local Storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Fungsi untuk mengubah status tugas
function toggleTaskStatus(id) {
    const taskIndex = tasks.findIndex(task => task.id === id);
    if (taskIndex > -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
    }
}

// Fungsi untuk menghapus tugas
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}