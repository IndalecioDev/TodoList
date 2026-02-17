// ---------- TO-DO ----------
const form = document.getElementById("form");
const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const list = document.getElementById("list");
const filter = document.getElementById("filter");
const search = document.getElementById("search");
const clearDoneBtn = document.getElementById("clearDone");
const counter = document.getElementById("counter");

const TODO_KEY = "todo_simple_v2";
let tasks = load(TODO_KEY);

document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().slice(0, 10);
  dateInput.value = today;

  // Evento por defecto: hoy (si quieres)
  const eventDate = document.getElementById("eventDate");
  eventDate.value = today;

  renderTodos();
  renderEvents();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  const dueDate = dateInput.value || null;
  if (!title) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    dueDate,
    done: false,
    createdAt: Date.now(),
  });

  save(TODO_KEY, tasks);
  taskInput.value = "";
  taskInput.focus();
  renderTodos();
});

filter.addEventListener("change", renderTodos);
search.addEventListener("input", renderTodos);

clearDoneBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  save(TODO_KEY, tasks);
  renderTodos();
});

function toggleDone(id){
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  save(TODO_KEY, tasks);
  renderTodos();
}

function removeTask(id){
  tasks = tasks.filter(t => t.id !== id);
  save(TODO_KEY, tasks);
  renderTodos();
}

function renderTodos(){
  list.innerHTML = "";
  const q = search.value.trim().toLowerCase();
  let view = tasks.slice();

  if (filter.value === "active") view = view.filter(t => !t.done);
  if (filter.value === "done") view = view.filter(t => t.done);

  if (q) view = view.filter(t => t.title.toLowerCase().includes(q));

  view.sort((a,b) => {
    if (a.done !== b.done) return a.done - b.done; // pendientes arriba
    const ad = a.dueDate || "9999-12-31";
    const bd = b.dueDate || "9999-12-31";
    if (ad !== bd) return ad.localeCompare(bd);
    return b.createdAt - a.createdAt;
  });

  for (const t of view){
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";

    const left = document.createElement("div");
    left.className = "left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = t.done;
    checkbox.addEventListener("change", () => toggleDone(t.id));

    const textWrap = document.createElement("div");
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = t.title;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = t.dueDate ? `📅 ${formatDate(t.dueDate)}` : "Sin fecha";

    textWrap.appendChild(title);
    textWrap.appendChild(meta);

    left.appendChild(checkbox);
    left.appendChild(textWrap);

    const actions = document.createElement("div");
    actions.className = "actions";

    const del = document.createElement("button");
    del.className = "small";
    del.type = "button";
    del.textContent = "Borrar";
    del.addEventListener("click", () => removeTask(t.id));

    actions.appendChild(del);

    li.appendChild(left);
    li.appendChild(actions);

    list.appendChild(li);
  }

  const pending = tasks.filter(t => !t.done).length;
  counter.textContent = `Pendientes: ${pending} · Total: ${tasks.length}`;
}

// ---------- EVENTOS ----------
const eventForm = document.getElementById("eventForm");
const eventTitle = document.getElementById("eventTitle");
const eventDate = document.getElementById("eventDate");
const eventList = document.getElementById("eventList");
const clearEvents = document.getElementById("clearEvents");

const EVENTS_KEY = "events_v1";
let events = load(EVENTS_KEY);

eventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = eventTitle.value.trim();
  const date = eventDate.value;
  if (!title || !date) return;

  events.unshift({
    id: crypto.randomUUID(),
    title,
    date,
    createdAt: Date.now(),
  });

  save(EVENTS_KEY, events);
  eventTitle.value = "";
  eventTitle.focus();
  renderEvents();
});

clearEvents.addEventListener("click", () => {
  events = [];
  save(EVENTS_KEY, events);
  renderEvents();
});

function removeEvent(id){
  events = events.filter(ev => ev.id !== id);
  save(EVENTS_KEY, events);
  renderEvents();
}

function renderEvents(){
  eventList.innerHTML = "";

  const view = events.slice().sort((a,b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return b.createdAt - a.createdAt;
  });

  for (const ev of view){
    const li = document.createElement("li");

    const left = document.createElement("div");
    left.className = "left";

    const textWrap = document.createElement("div");

    const title = document.createElement("div");
    title.className = "title";
    title.textContent = ev.title;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = `📅 ${formatDate(ev.date)}`;

    textWrap.appendChild(title);
    textWrap.appendChild(meta);

    left.appendChild(textWrap);

    const actions = document.createElement("div");
    actions.className = "actions";

    const del = document.createElement("button");
    del.className = "small";
    del.type = "button";
    del.textContent = "Borrar";
    del.addEventListener("click", () => removeEvent(ev.id));

    actions.appendChild(del);

    li.appendChild(left);
    li.appendChild(actions);

    eventList.appendChild(li);
  }
}

// ---------- HELPERS ----------
function formatDate(iso){
  const [y,m,d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function save(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
