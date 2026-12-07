const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");
const addButton = document.getElementById("add-task");
const searchInput = document.getElementById("search-input");
const priorityFilter = document.getElementById("priority-filter");
const board = document.getElementById("board");
const summary = document.getElementById("task-summary");
const darkModeButton = document.getElementById("dark-mode");

const columns = ["todo", "progress", "done"];

const lists = {
    todo: document.getElementById("todo-list"),
    progress: document.getElementById("progress-list"),
    done: document.getElementById("done-list")
};
function createTask(title, priority) {

    const card = document.createElement("div");
    card.className = "task-card";
    card.dataset.status = "todo";
    card.dataset.priority = priority;

    const heading = document.createElement("p");
    heading.className = "task-title";
    heading.textContent = title;

    const badge = document.createElement("span");
    badge.className = "priority priority-" + priority.toLowerCase();
    badge.textContent = priority;

    const time = document.createElement("p");
    time.className = "created-time";
    time.textContent = "Added at " +
        new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    const actions = document.createElement("div");
    actions.className = "card-actions";

    actions.innerHTML = `<button data-action="left">Move Left</button>
        <button data-action="right">Move Right</button>
        <button data-action="edit">Edit</button>
        <button data-action="delete">Delete</button>
    `;

    card.append(heading, badge, time, actions);

    updateButtons(card);

    return card;
}

function addTask() {

    const title = titleInput.value.trim();

    if (title === "") return;

    const task = createTask(title, priorityInput.value);

    lists.todo.appendChild(task);

    titleInput.value = "";

    updateBoard();
}

addButton.addEventListener("click", addTask);

titleInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});

function updateButtons(card) {

    const status = card.dataset.status;

    card.querySelector('[data-action="left"]').disabled =
        status === "todo";

    card.querySelector('[data-action="right"]').disabled =
        status === "done";

    card.classList.toggle("completed", status === "done");
}

function updateBoard() {

    let total = 0;
    let done = 0;

    columns.forEach(function(status) {

        const list = lists[status];
        const tasks = list.querySelectorAll(".task-card");
        const count = tasks.length;

        total += count;

        if (status === "done") {
            done = count;
        }

        list.parentElement.querySelector(".count-badge").textContent = count;
        let empty = list.querySelector(".empty-state");

        if (count === 0 && !empty) {
            empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No tasks here yet";
            list.appendChild(empty);
        }

        if (count > 0 && empty) {
            empty.remove();
        }

    });
    summary.textContent = `Total: ${total} | Done: ${done}`;

    filterTasks();
}

function moveTask(card, direction) {
    const current = columns.indexOf(card.dataset.status);
    const next = current + direction;

    if (next < 0 || next >= columns.length) return;

    const newStatus = columns[next];

    card.dataset.status = newStatus;
    lists[newStatus].appendChild(card);

    updateButtons(card);
    updateBoard();
}

function editTask(card) {

    if (card.querySelector(".edit-input")) return;

    const heading = card.querySelector(".task-title");
    const input = document.createElement("input");

    input.className = "edit-input";
    input.value = heading.textContent;

    card.dataset.oldTitle = heading.textContent;

    heading.replaceWith(input);

    const actions = card.querySelector(".card-actions");

    const editActions = document.createElement("div");
    editActions.className = "edit-actions";

    editActions.innerHTML = `
        <button data-action="save">Save</button>
        <button data-action="cancel">Cancel</button>
    `;

    actions.replaceWith(editActions);

    input.focus();
}

function finishEdit(card, save) {

    const input = card.querySelector(".edit-input");

    if (!input) return;

    let title = card.dataset.oldTitle;

    if (save && input.value.trim() !== "") {
        title = input.value.trim();
    }

    const heading = document.createElement("p");
    heading.className = "task-title";
    heading.textContent = title;

    input.replaceWith(heading);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    actions.innerHTML = `
        <button data-action="left">Move Left</button>
        <button data-action="right">Move Right</button>
        <button data-action="edit">Edit</button>
        <button data-action="delete">Delete</button>
    `;

    card.querySelector(".edit-actions").replaceWith(actions);

    delete card.dataset.oldTitle;

    updateButtons(card);
    updateBoard();
}

board.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const card = button.closest(".task-card");

    if (!card) return;

    const action = button.dataset.action;

    if (action === "left") {
        moveTask(card, -1);
    }

    else if (action === "right") {
        moveTask(card, 1);
    }

    else if (action === "edit") {
        editTask(card);
    }

    else if (action === "save") {
        finishEdit(card, true);
    }

    else if (action === "cancel") {
        finishEdit(card, false);
    }

    else if (action === "delete") {

        card.classList.add("deleting");

        setTimeout(function() {
            card.remove();
            updateBoard();
        }, 200);

    }

});

board.addEventListener("dblclick", function(event) {

    if (event.target.classList.contains("task-title")) {
        editTask(event.target.closest(".task-card"));
    }

});

board.addEventListener("keydown", function(event) {

    if (!event.target.classList.contains("edit-input")) return;

    const card = event.target.closest(".task-card");

    if (event.key === "Enter") {
        finishEdit(card, true);
    }

    if (event.key === "Escape") {
        finishEdit(card, false);
    }

});
function filterTasks() {

    const search = searchInput.value.toLowerCase();
    const priority = priorityFilter.value;

    document.querySelectorAll(".task-card").forEach(function(card) {

        const titleElement = card.querySelector(".task-title, .edit-input");
        const title = (titleElement.value ?? titleElement.textContent).toLowerCase();

        const matchesTitle = title.includes(search);
        const matchesPriority =
            priority === "All" || card.dataset.priority === priority;

        card.hidden = !(matchesTitle && matchesPriority);

    });

}

searchInput.addEventListener("input", filterTasks);
priorityFilter.addEventListener("change", filterTasks);

darkModeButton.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    darkModeButton.textContent =
        document.body.classList.contains("dark")
        ? "Light Mode"
        : "Dark Mode";

});
board.addEventListener("mouseover", function(event) {

    const card = event.target.closest(".task-card");

    if (card) {
        card.style.boxShadow = "0 3px 8px #02432c";
    }
});
board.addEventListener("mouseout", function(event) {
    const card = event.target.closest(".task-card");
    if (card) {
        card.style.boxShadow = "";
    }
});
updateBoard();
