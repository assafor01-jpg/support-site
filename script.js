const form = document.getElementById("requestForm");
const list = document.getElementById("requestsList");
const message = document.getElementById("message");
const search = document.getElementById("search");
const statusFilter = document.getElementById("statusFilter");

let requests = JSON.parse(localStorage.getItem("techSupportRequests") || "[]");

function save() {
  localStorage.setItem("techSupportRequests", JSON.stringify(requests));
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const filter = statusFilter.value;

  const filtered = requests.filter(r => {
    const matchesSearch =
      r.name.toLowerCase().includes(query) ||
      r.category.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query);
    const matchesStatus = filter === "all" || r.status === filter;
    return matchesSearch && matchesStatus;
  });

  list.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Заявок по заданным условиям нет.";
    list.appendChild(empty);
    return;
  }

  filtered.forEach(r => {
    const card = document.createElement("article");
    card.className = "request";

    const title = document.createElement("h3");
    title.textContent = `Заявка №${r.id}`;
    card.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "meta";
    addField(meta, "Пользователь", r.name);
    addField(meta, "Кабинет", r.room || "Не указан");
    addField(meta, "Email", r.email);
    addField(meta, "Категория", r.category);
    addField(meta, "Приоритет", r.priority);
    addField(meta, "Создано", r.created);
    card.appendChild(meta);

    const descTitle = document.createElement("strong");
    descTitle.textContent = "Описание:";
    card.appendChild(descTitle);

    const desc = document.createElement("div");
    desc.className = "description";
    // textContent предотвращает вставку HTML/JavaScript (XSS).
    desc.textContent = r.description;
    card.appendChild(desc);

    const status = document.createElement("span");
    status.className = "status" + (r.status === "Выполнено" ? " done" : "");
    status.textContent = "Статус: " + r.status;
    card.appendChild(status);

    if (r.status === "Новая") {
      const done = document.createElement("button");
      done.textContent = "Выполнено";
      done.style.marginLeft = "10px";
      done.addEventListener("click", () => {
        r.status = "Выполнено";
        save();
        render();
      });
      card.appendChild(done);
    }

    list.appendChild(card);
  });
}

function addField(parent, label, value) {
  const item = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = label + ": ";
  item.appendChild(strong);
  const span = document.createElement("span");
  span.textContent = value;
  item.appendChild(span);
  parent.appendChild(item);
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const room = document.getElementById("room").value.trim();
  const email = document.getElementById("email").value.trim();
  const category = document.getElementById("category").value;
  const priority = document.getElementById("priority").value;
  const description = document.getElementById("description").value.trim();

  if (!name || !email || !description) {
    showMessage("Пожалуйста, заполните все обязательные поля.", "error");
    return;
  }
  if (!email.includes("@")) {
    showMessage("Email должен содержать символ @.", "error");
    return;
  }
  if (description.length < 10) {
    showMessage("Описание проблемы должно содержать минимум 10 символов.", "error");
    return;
  }

  const nextId = requests.length ? Math.max(...requests.map(r => r.id)) + 1 : 1;
  const created = new Date().toLocaleString("ru-RU");

  requests.push({
    id: nextId, name, room, email, category, priority,
    description, created, status: "Новая"
  });

  save();
  form.reset();
  showMessage("Заявка успешно зарегистрирована.", "success");
  render();
});

search.addEventListener("input", render);
statusFilter.addEventListener("change", render);

render();
