const library = new Library();

const state = {
  query: "",
  genre: "",
  sortKey: "",
  sortDir: 1
};

// 6.2
function createRow(book) {
  const $row = $("<tr>", {
    class: "book",
    "data-id": book.id,
    "data-genre": book.genre,
    "data-available": book.available
  });

  $row.append(
    $("<td>", { class: "title", text: book.title }),
    $("<td>", { class: "author", text: book.author }),
    $("<td>", { class: "year", text: book.year }),
    $("<td>", { class: "genre", text: book.genre }),
    $("<td>", { class: "rating", text: book.rating }),
    $("<td>").append(
      $("<button>", {
        class: "take",
        type: "button",
        text: book.available ? "Взять" : "Выдана"
      }).prop("disabled", !book.available)
    )
  );

  return $row;
}

// 6.2
function renderCatalog(list) {
  $("#books tbody").empty().append(list.map(createRow));
}

function refreshCatalog() {
  renderCatalog(library.find(state));
}

// 6.2
function renderAuth() {
  const $auth = $("#auth").empty();

  if (library.currentUser) {
    $auth
      .text(`Здравствуйте, ${library.currentUser.name}. `)
      .append($("<button>", { id: "logout-btn", type: "button", text: "Выйти" }));
  } else {
    $auth
      .text("Гость. ")
      .append($("<button>", { id: "login-btn", type: "button", text: "Войти" }));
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

// 6.2
function renderMyBooks() {
  const $list = $("#my-list").empty();

  if (!library.currentUser) {
    renderHistory();
    return;
  }

  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const $li = $("<li>", { "data-loan-id": loan.id })
      .text(`${book.title} — взята ${loan.takenAt} `)
      .append($("<button>", { class: "return-btn", type: "button", text: "Вернуть" }));

    $list.append($li);
  });

  renderHistory();
}

// 6.2
function renderHistory() {
  let $history = $("#history-list");
  if (!$history.length) {
    $history = $("<ul>", { id: "history-list" }).hide().insertAfter("#my-list");
  }

  $history.empty();

  if (library.currentUser) {
    library.getHistory(library.currentUser.id).forEach(loan => {
      const book = library.books.find(b => b.id === loan.bookId);
      const $li = $("<li>", { "data-loan-id": loan.id });

      if (loan.rating) {
        $li.text(
          `${book.title} — возвращена ${loan.returnedAt}, оценка: ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`
        );
      } else {
        $li.text(`${book.title} — возвращена ${loan.returnedAt}. Оценить: `);
        const $select = $("<select>", { class: "rate-select", "data-loan-id": loan.id });
        for (let i = 1; i <= 5; i++) {
          $select.append($("<option>", { value: i, text: i }));
        }
        $li.append($select);
      }

      $history.append($li);
    });
  }

  $history.fadeIn(200);
}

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

// 6.1
$(function () {
  init();

  $("#books").on("click", ".take", function () {
    if ($(this).prop("disabled")) return;
    const id = Number($(this).closest("tr").data("id"));
    act(() => library.takeBook(id));
  });

  $("#books thead").on("click", "th[data-sort]", function () {
    const key = $(this).data("sort");
    if (state.sortKey === key) {
      state.sortDir *= -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refreshCatalog();
  });

  $("#auth").on("click", "#login-btn", function () {
    $("#login").stop(true, true).fadeToggle(200);
  });

  $("#auth").on("click", "#logout-btn", function () {
    act(() => library.logout());
  });

  $("#login-form").on("submit", function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this));

    try {
      library.login(data.login, data.password);
      $("#login-error").text("");
      this.reset();
      $("#login").stop(true, true).fadeOut(200);
      renderAuth();
      renderMyBooks();
      refreshCatalog();
    } catch (err) {
      $("#login-error").text(err.message);
    }
  });

  $("#add-form").on("submit", function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this));
    data.available = this.elements.available.checked;

    try {
      library.addBook(data);
      $("#add-error").text("");
      this.reset();
      refreshCatalog();
    } catch (err) {
      $("#add-error").text(err.message);
    }
  });

  $("#search-form").on("submit", function (e) {
    e.preventDefault();
  });

  $("#search-form input[name='q']").on("input", function () {
    state.query = $(this).val();
    refreshCatalog();
  });

  $("#search-form select[name='genre']").on("change", function () {
    state.genre = $(this).val();
    refreshCatalog();
  });

  $("#my").on("click", ".return-btn", function () {
    const loanId = Number($(this).closest("li").data("loan-id"));
    act(() => library.returnBook(loanId));
  });

  $("#my").on("change", ".rate-select", function () {
    const loanId = Number($(this).data("loan-id"));
    act(() => library.rateLoan(loanId, $(this).val()));
  });

  $(window).on("resize", function () {
    console.log("Ширина окна:", $(window).width());
  });

  const originalTitle = document.title;
  $(document).on("visibilitychange", function () {
    document.title = document.hidden ? "Вернись" : originalTitle;
  });
});