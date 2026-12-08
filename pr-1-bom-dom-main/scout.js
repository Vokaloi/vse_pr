function getBookRows() {
  return Array.from(document.querySelectorAll("tr.book"));
}

function getRowByBookId(id) {
  return document.querySelector(`tr.book[data-id="${id}"]`);
}

function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent);
}

function findByAuthor(text) {
  const needle = text.toLowerCase();
  return getBookRows()
    .filter(row => row.querySelector(".author").textContent.toLowerCase().includes(needle))
    .map(row => row.querySelector(".title").textContent);
}

function getRowFromButton(btn) {
  return btn.closest("tr");
}

function readBooks() {
  return getBookRows().map(row => ({
    id: Number(row.dataset.id),
    title: row.querySelector(".title").textContent,
    author: row.querySelector(".author").textContent,
    year: Number(row.querySelector(".year").textContent),
    genre: row.querySelector(".genre").textContent,
    available: row.dataset.available === "true",
    rating: Number(row.querySelector(".rating").textContent)
  }));
}

function getMyBookIds() {
  return Array.from(document.querySelectorAll("#my-list li"))
    .map(li => Number(li.dataset.bookId));
}