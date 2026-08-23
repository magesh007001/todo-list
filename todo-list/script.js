// ==========================================
// To-Do List Application
// JavaScript Logic & State Management
// ==========================================

// Application state
let todos = [];

let currentFilter = "all";


// ==========================================
// DOM Elements
// ==========================================

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyMessage = document.getElementById("emptyMessage");
const taskCount = document.getElementById("taskCount");

const filterButtons =
    document.querySelectorAll(".filter-btn");

const clearCompletedButton =
    document.getElementById("clearCompleted");


// ==========================================
// Load tasks from Local Storage
// ==========================================

function loadTodos() {

    const savedTodos =
        localStorage.getItem("todos");

    if (savedTodos) {

        todos = JSON.parse(savedTodos);

    } else {

        todos = [];

    }

    renderTodos();
}


// ==========================================
// Save tasks to Local Storage
// ==========================================

function saveTodos() {

    localStorage.setItem(
        "todos",
        JSON.stringify(todos)
    );
}


// ==========================================
// Generate unique ID
// ==========================================

function generateId() {

    return Date.now() +
        Math.random().toString(16).slice(2);

}


// ==========================================
// Add new task
// ==========================================

function addTodo(taskText) {

    const newTodo = {

        id: generateId(),

        text: taskText,

        completed: false

    };

    todos.push(newTodo);

    saveTodos();

    renderTodos();

}


// ==========================================
// Get filtered tasks
// ==========================================

function getFilteredTodos() {

    if (currentFilter === "active") {

        return todos.filter(
            todo => !todo.completed
        );

    }

    if (currentFilter === "completed") {

        return todos.filter(
            todo => todo.completed
        );

    }

    return todos;

}


// ==========================================
// Render tasks
// ==========================================

function renderTodos() {

    todoList.innerHTML = "";

    const filteredTodos =
        getFilteredTodos();


    if (filteredTodos.length === 0) {

        emptyMessage.classList.remove("hidden");

    } else {

        emptyMessage.classList.add("hidden");

    }


    filteredTodos.forEach(todo => {

        const listItem =
            document.createElement("li");

        listItem.className = "todo-item";

        listItem.dataset.id = todo.id;


        if (todo.completed) {

            listItem.classList.add("completed");

        }


        listItem.innerHTML = `

            <input
                type="checkbox"
                class="task-checkbox"
                data-action="toggle"
                ${todo.completed ? "checked" : ""}
                aria-label="Mark task as completed"
            >

            <span class="task-text">
                ${escapeHTML(todo.text)}
            </span>

            <div class="task-actions">

                <button
                    type="button"
                    class="edit-btn"
                    data-action="edit">
                    Edit
                </button>

                <button
                    type="button"
                    class="delete-btn"
                    data-action="delete">
                    Delete
                </button>

            </div>
        `;


        todoList.appendChild(listItem);

    });


    updateTaskCount();

}


// ==========================================
// Prevent HTML injection
// ==========================================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ==========================================
// Update task count
// ==========================================

function updateTaskCount() {

    const activeCount =
        todos.filter(
            todo => !todo.completed
        ).length;


    if (activeCount === 1) {

        taskCount.textContent =
            "1 task remaining";

    } else {

        taskCount.textContent =
            `${activeCount} tasks remaining`;

    }

}


// ==========================================
// Toggle task completed status
// ==========================================

function toggleTodo(todoId) {

    const todo =
        todos.find(
            item => item.id === todoId
        );


    if (!todo) {
        return;
    }


    todo.completed =
        !todo.completed;


    saveTodos();

    renderTodos();

}


// ==========================================
// Delete task
// ==========================================

function deleteTodo(todoId) {

    todos =
        todos.filter(
            todo => todo.id !== todoId
        );


    saveTodos();

    renderTodos();

}


// ==========================================
// Edit task
// ==========================================

function editTodo(todoId, newText) {

    const todo =
        todos.find(
            item => item.id === todoId
        );


    if (!todo) {
        return;
    }


    const trimmedText =
        newText.trim();


    if (trimmedText === "") {

        alert("Task cannot be empty.");

        return;

    }


    todo.text = trimmedText;


    saveTodos();

    renderTodos();

}


// ==========================================
// Start editing a task
// ==========================================

function startEditing(listItem, todo) {

    listItem.innerHTML = `

        <input
            type="text"
            class="edit-input"
            value="${escapeHTML(todo.text)}"
            autocomplete="off"
        >

        <div class="task-actions">

            <button
                type="button"
                class="save-btn"
                data-action="save">
                Save
            </button>

            <button
                type="button"
                class="cancel-btn"
                data-action="cancel">
                Cancel
            </button>

        </div>

    `;


    const input =
        listItem.querySelector(".edit-input");


    input.focus();


    input.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                editTodo(
                    todo.id,
                    input.value
                );

            }


            if (event.key === "Escape") {

                renderTodos();

            }

        }
    );

}


// ==========================================
// Add task form
// ==========================================

todoForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const taskText =
            todoInput.value.trim();


        if (taskText === "") {

            return;

        }


        addTodo(taskText);


        todoInput.value = "";

        todoInput.focus();

    }
);


// ==========================================
// Event Delegation
// ==========================================

todoList.addEventListener(
    "click",
    function(event) {

        const actionButton =
            event.target.closest("[data-action]");


        if (!actionButton) {

            return;

        }


        const listItem =
            actionButton.closest(".todo-item");


        if (!listItem) {

            return;

        }


        const todoId =
            listItem.dataset.id;


        const action =
            actionButton.dataset.action;


        const todo =
            todos.find(
                item => item.id === todoId
            );


        if (!todo) {

            return;

        }


        if (action === "edit") {

            startEditing(
                listItem,
                todo
            );

        }


        if (action === "delete") {

            deleteTodo(todoId);

        }


        if (action === "save") {

            const input =
                listItem.querySelector(".edit-input");


            editTodo(
                todoId,
                input.value
            );

        }


        if (action === "cancel") {

            renderTodos();

        }

    }
);


// ==========================================
// Checkbox event delegation
// ==========================================

todoList.addEventListener(
    "change",
    function(event) {

        if (
            !event.target.matches(
                ".task-checkbox"
            )
        ) {

            return;

        }


        const listItem =
            event.target.closest(".todo-item");


        const todoId =
            listItem.dataset.id;


        toggleTodo(todoId);

    }
);


// ==========================================
// Filter buttons
// ==========================================

filterButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            function() {

                currentFilter =
                    button.dataset.filter;


                filterButtons.forEach(
                    btn => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                button.classList.add(
                    "active"
                );


                renderTodos();

            }
        );

    }
);


// ==========================================
// Clear completed tasks
// ==========================================

clearCompletedButton.addEventListener(
    "click",
    function() {

        todos =
            todos.filter(
                todo => !todo.completed
            );


        saveTodos();

        renderTodos();

    }
);


// ==========================================
// Initialize application
// ==========================================

loadTodos();