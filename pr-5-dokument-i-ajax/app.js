const library = new Library();

let sortKey = "";
let sortDir = 1;

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  row.innerHTML = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button" ${book.available ? "" : "disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `;
  return row;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

function refreshCatalog() {
  let result = [...library.books];
  
  if (sortKey) {
    result.sort((a, b) => {
      if (typeof a[sortKey] === "string") {
        return a[sortKey].localeCompare(b[sortKey], "ru") * sortDir;
      }
      return (a[sortKey] - b[sortKey]) * sortDir;
    });
  }
  
  renderCatalog(result);
}

function renderAuth() {
  const auth = document.getElementById("auth");
  auth.innerHTML = "";
  if (library.currentUser) {
    auth.textContent = `Здравствуйте, ${library.currentUser.name}. `;
    const btn = document.createElement("button");
    btn.textContent = "Выйти";
    btn.id = "logout-btn";
    auth.append(btn);
  } else {
    auth.textContent = "Гость. ";
    const btn = document.createElement("button");
    btn.textContent = "Войти";
    btn.id = "login-btn";
    auth.append(btn);
  }
}

function showMessage(msg) {
  alert(msg);
}

function act(action) {
  try {
    action();
    refreshCatalog();
    renderMyBooks();
    renderAuth();
  } catch (e) {
    showMessage(e.message);
  }
}

function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.innerHTML = "";
  
  if (!library.currentUser) return;

  const activeLoans = library.getActiveLoans(library.currentUser.id);
  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = loan.id;
    li.textContent = `${book.title} — взята ${loan.takenAt} `;
    
    const btn = document.createElement("button");
    btn.textContent = "Вернуть";
    btn.className = "return-btn";
    li.append(btn);
    list.append(li);
  });
  
  renderHistory();
}

function renderHistory() {
  let historyList = document.getElementById("history-list");
  if (!historyList) {
    historyList = document.createElement("ul");
    historyList.id = "history-list";
    document.getElementById("my-list").after(historyList);
  }
  historyList.innerHTML = "";
  
  if (!library.currentUser) return;

  const history = library.getHistory(library.currentUser.id);
  history.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = loan.id;
    
    if (loan.rating) {
      li.textContent = `${book.title} — возвращена ${loan.returnedAt}, оценка: ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`;
    } else {
      li.textContent = `${book.title} — возвращена ${loan.returnedAt}. Оценить: `;
      const select = document.createElement("select");
      select.className = "rate-select";
      for (let i = 1; i <= 5; i++) {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = i;
        select.append(opt);
      }
      select.dataset.loanId = loan.id;
      li.append(select);
    }
    historyList.append(li);
  });
}

// 5.3
async function init() {
  try {
    await library.load();
    renderAuth();
    refreshCatalog();
    renderMyBooks();
  } catch (e) {
    showMessage("Не удалось загрузить данные: " + e.message);
  }
}

init();

document.getElementById("books").addEventListener("click", (e) => {
  const btn = e.target.closest(".take");
  if (!btn || btn.disabled) return;
  const row = btn.closest("tr");
  act(() => library.takeBook(Number(row.dataset.id)));
});

document.querySelector("#books thead").addEventListener("click", (e) => {
  const th = e.target.closest("th[data-sort]");
  if (!th) return;
  
  const key = th.dataset.sort;
  if (sortKey === key) {
    sortDir *= -1;
  } else {
    sortKey = key;
    sortDir = 1;
  }
  refreshCatalog();
});

document.getElementById("auth").addEventListener("click", (e) => {
  if (e.target.id === "login-btn") {
    document.getElementById("login").classList.remove("hidden");
  } else if (e.target.id === "logout-btn") {
    act(() => library.logout());
  }
});

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  const errorBox = document.getElementById("login-error");
  
  try {
    library.login(data.login, data.password);
    errorBox.textContent = "";
    form.reset();
    document.getElementById("login").classList.add("hidden");
    renderAuth();
    renderMyBooks();
    refreshCatalog();
  } catch (err) {
    errorBox.textContent = err.message;
  }
});

document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  data.available = form.elements.available.checked;
  const errorBox = document.getElementById("add-error");
  
  try {
    library.addBook(data);
    errorBox.textContent = "";
    form.reset();
    refreshCatalog();
  } catch (err) {
    errorBox.textContent = err.message;
  }
});

document.getElementById("my").addEventListener("click", (e) => {
  if (e.target.classList.contains("return-btn")) {
    const loanId = Number(e.target.closest("li").dataset.loanId);
    act(() => library.returnBook(loanId));
  }
});

document.getElementById("my").addEventListener("change", (e) => {
  if (e.target.classList.contains("rate-select")) {
    const loanId = Number(e.target.dataset.loanId);
    act(() => library.rateLoan(loanId, e.target.value));
  }
});

document.getElementById("search-form").addEventListener("submit", (e) => e.preventDefault());

// 5.1
window.addEventListener("resize", () => {
  console.log("Ширина окна:", window.innerWidth);
});

// 5.1
const originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = originalTitle;
  }
});