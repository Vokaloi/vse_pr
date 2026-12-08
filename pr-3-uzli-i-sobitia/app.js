const library = new Library({ books, users, loans });
library.currentUser = users[0];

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
    <td></td>
  `;

  const btn = document.createElement("button");
  btn.className = "take";
  btn.type = "button";
  btn.textContent = book.available ? "Взять" : "Выдана";
  btn.disabled = !book.available;
  
  // 3.5
  btn.addEventListener("click", () => take(book.id));
  
  row.lastElementChild.append(btn);
  return row;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

// 3.5
function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.innerHTML = "";
  
  if (!library.currentUser) return;

  const activeLoans = library.getActiveLoans(library.currentUser.id);
  
  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = loan.bookId;
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    list.append(li);
  });
}

// 3.4
const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

function refresh() {
  renderCatalog(library.find(state));
}

// 3.5
function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
    renderMyBooks();
  } catch (e) {
    alert(e.message);
  }
}

// 3.4
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
});

document.querySelector("input[name='q']").addEventListener("input", (e) => {
  state.query = e.target.value;
  refresh();
});

document.querySelector("select[name='genre']").addEventListener("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

document.querySelectorAll("#books th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
});

refresh();
renderMyBooks();