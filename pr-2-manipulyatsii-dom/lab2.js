// 2.1
(() => {
  document.querySelector("h1").textContent = "Библиотека колледжа";

  document.getElementById("year").textContent = new Date().getFullYear();

  const auth = document.getElementById("auth");
  auth.textContent = "Здравствуйте, Анна!";
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');

  // textContent выводит теги буквально текстом, innerHTML разбирает их как разметку
  auth.textContent = "Здравствуйте, <b>Анна</b>!";
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');
  console.log("textContent-вариант:", auth.innerHTML);

  auth.innerHTML = "Здравствуйте, <b>Анна</b>!";
  auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');
  console.log("innerHTML-вариант:", auth.innerHTML);
})();


// 2.2
(() => {
  const sortKeys = [...document.querySelectorAll("#books th[data-sort]")]
    .map(th => th.dataset.sort);
  console.log("data-sort:", sortKeys);

  document.querySelectorAll("#books .take").forEach(btn => {
    const row = btn.closest("tr");
    btn.title = row.dataset.available === "true" ? "Взять книгу" : "Книга выдана";
  });

  const row6 = document.querySelector('#books tr.book[data-id="6"]');
  row6.dataset.available = "true";
  row6.classList.remove("unavailable");
  const btn6 = row6.querySelector(".take");
  btn6.disabled = false;
  btn6.textContent = "Взять";
})();


// 2.2 B
(() => {
  const rows = [...document.querySelectorAll("#books tr.book")];
  const plain = rows.map(row => ({ ...row.dataset }));
  console.log("dataset как объекты:", plain);

  function normalizeDataset(dataset) {
    const result = {};
    for (const key in dataset) {
      const value = dataset[key];
      if (value === "true") result[key] = true;
      else if (value === "false") result[key] = false;
      else if (value.trim() !== "" && !Number.isNaN(Number(value))) result[key] = Number(value);
      else result[key] = value;
    }
    return result;
  }

  console.log("нормализованные:", rows.map(row => normalizeDataset(row.dataset)));
})();


// 2.3
(() => {
  document.querySelectorAll("#books tr.book").forEach(row => {
    const rating = Number(row.querySelector(".rating").textContent);
    if (rating >= 4.5) row.classList.add("highlight");
  });

  const login = document.getElementById("login");
  login.classList.remove("hidden");
  login.classList.add("hidden");

  const firstRow = document.querySelector("#books tr.book");
  console.log("есть highlight:", firstRow.classList.contains("highlight"));
  console.log("className:", firstRow.className);

  const unavailable = document.querySelectorAll('#books tr.book[data-available="false"]');
  unavailable.forEach(row => { row.style.opacity = "0.5"; });
  unavailable.forEach(row => { row.style.removeProperty("opacity"); });
})();


// 2.3 B
(() => {
  [...document.querySelectorAll("#books tr.book")].forEach((row, index) => {
    if (index % 2 === 0) row.classList.add("odd");
  });

  const style = document.createElement("style");
  style.textContent = ".odd { background: #f4f4f4; }";
  document.head.append(style);
})();


// 2.4
(() => {
  const list = document.getElementById("my-list");

  const hyperion = document.createElement("li");
  hyperion.textContent = "Гиперион";
  list.append(hyperion);

  const war = document.createElement("li");
  war.textContent = "Война и мир";
  list.prepend(war);

  const dog = document.createElement("li");
  dog.textContent = "Собачье сердце";
  list.firstElementChild.after(dog);

  list.lastElementChild.remove();

  const solaris = document.createElement("li");
  solaris.textContent = "Солярис";
  list.children[1].replaceWith(solaris);

  const tbody = document.getElementById("books").tBodies[0];
  const copy = tbody.firstElementChild.cloneNode(true);
  copy.dataset.id = "7";
  copy.querySelector(".title").textContent = "Копия";
  tbody.append(copy);
})();


// 2.4 B
(() => {
  const list = document.getElementById("my-list");
  list.insertAdjacentHTML("beforebegin", "<li>beforebegin</li>");
  list.insertAdjacentHTML("afterbegin", "<li>afterbegin</li>");
  list.insertAdjacentHTML("beforeend", "<li>beforeend</li>");
  list.insertAdjacentHTML("afterend", "<li>afterend</li>");
})();


// 2.5
function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  const title = document.createElement("td");
  title.className = "title";
  title.textContent = book.title;

  const author = document.createElement("td");
  author.className = "author";
  author.textContent = book.author;

  const year = document.createElement("td");
  year.className = "year";
  year.textContent = book.year;

  const genre = document.createElement("td");
  genre.className = "genre";
  genre.textContent = book.genre;

  const rating = document.createElement("td");
  rating.className = "rating";
  rating.textContent = book.rating;
  rating.dataset.value = book.rating;

  const action = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.textContent = book.available ? "Взять" : "Выдана";
  button.disabled = !book.available;
  action.append(button);

  row.append(title, author, year, genre, rating, action);
  return row;
}

function renderCatalog(list) {
  const tbody = document.getElementById("books").tBodies[0];
  tbody.replaceChildren(...list.map(createRow));
}

// 2.5
(() => {
  renderCatalog(books);

  renderCatalog(books.filter(b => b.available));

  renderCatalog(books.filter(b => b.genre === "Роман"));

  renderCatalog([...books].sort((a, b) => b.year - a.year));

  renderCatalog([]);

  renderCatalog([
    { id: 100, title: "<i>Тест</i>", author: "Тест", year: 2026, genre: "Роман", available: true, rating: 5 }
  ]);

  renderCatalog(books);
})();


// 2.5 B
(() => {
  document.querySelectorAll("#books .rating").forEach(cell => {
    const value = Number(cell.dataset.value);
    const filled = Math.round(value);
    cell.textContent = "★".repeat(filled) + "☆".repeat(5 - filled);
    if (value >= 4.7) cell.classList.add("top");
  });
})();


// 2.6
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  const items = loans
    .filter(loan => loan.userId === userId && loan.returnedAt === null)
    .map(loan => {
      const book = books.find(b => b.id === loan.bookId);
      const li = document.createElement("li");
      li.dataset.bookId = loan.bookId;
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      return li;
    });

  list.replaceChildren(...items);
  console.log(`renderMyBooks(${userId}):`, items.length);
}

renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);


// 2.6 B
function renderHistory(userId) {
  const myList = document.getElementById("my-list");
  const title = document.createElement("h3");
  title.textContent = "История";

  const history = document.createElement("ul");
  history.id = "history";

  const items = loans
    .filter(loan => loan.userId === userId && loan.returnedAt !== null)
    .map(loan => {
      const book = books.find(b => b.id === loan.bookId);
      const li = document.createElement("li");
      li.textContent = `${book.title} — ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`;
      return li;
    });

  history.append(...items);
  myList.after(title, history);
  console.log(`renderHistory(${userId}):`, items.length);
}

renderHistory(1);