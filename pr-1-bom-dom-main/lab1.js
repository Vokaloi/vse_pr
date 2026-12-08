// 1.1
(() => {
  console.log("Адрес страницы:", location.href);
  console.log("Имя файла:", location.pathname.split("/").pop());
  console.log("Язык браузера:", navigator.language);
  console.log("Ширина окна:", window.innerWidth, "Высота окна:", window.innerHeight);
  console.log("navigator.onLine:", navigator.onLine);

  const userName = prompt("Как вас зовут?");
  console.log(userName === null ? "Аноним" : userName);

  setTimeout(() => {
    location.hash = "#my";
    setTimeout(() => {
      location.hash = "#catalog";
    }, 3000);
  }, 3000);

  let seconds = 0;
  const timerId = setInterval(() => {
    seconds += 1;
    console.log(`Вы на странице ${seconds} с`);
    if (seconds === 10) clearInterval(timerId);
  }, 1000);
})();


// 1.2
(() => {
  const nav = document.querySelector("nav");
  console.log("nav childNodes:", nav.childNodes.length, "children:", nav.children.length);

  const myList = document.getElementById("my-list");
  const mySection = document.getElementById("my");
  const mainEl = document.querySelector("main");

  // childNodes возвращает все дочерние узлы, включая текстовые (пробелы и переносы строк),
  // а children — только дочерние элементы, поэтому childNodes.length больше или равно children.length
  console.log("my-list childNodes:", myList.childNodes.length, "children:", myList.children.length);
  console.log("my childNodes:", mySection.childNodes.length, "children:", mySection.children.length);
  console.log("main childNodes:", mainEl.childNodes.length, "children:", mainEl.children.length);

  console.log("my-list firstChild.nodeType:", myList.firstChild.nodeType);
  console.log("my-list lastChild.nodeType:", myList.lastChild.nodeType);

  function countNodes(node) {
    const result = {};
    result[node.nodeType] = (result[node.nodeType] || 0) + 1;
    for (const child of node.childNodes) {
      const sub = countNodes(child);
      for (const type in sub) {
        result[type] = (result[type] || 0) + sub[type];
      }
    }
    return result;
  }
  console.log(countNodes(document.body));
})();


// 1.3
(() => {
  const table = document.getElementById("books");
  const tbody = table.tBodies[0];

  console.log(tbody.rows[2].cells[1].textContent);

  for (const row of tbody.rows) {
    console.log(row.cells[0].textContent + " — " + row.cells[2].textContent);
  }

  console.log(tbody.lastElementChild.cells[0].textContent);

  let currentRow = tbody.firstElementChild;
  while (currentRow) {
    console.log(currentRow.dataset.id);
    currentRow = currentRow.nextElementSibling;
  }

  let oldest = tbody.rows[0];
  for (const row of tbody.rows) {
    if (Number(row.cells[2].textContent) < Number(oldest.cells[2].textContent)) {
      oldest = row;
    }
  }
  console.log(oldest.cells[0].textContent + " (" + oldest.cells[2].textContent + ")");
})();


// 1.4
(() => {
  const titles = [...document.querySelectorAll("#books .book .title")].map(td => td.textContent);
  console.log("1:", titles);

  const availableCount = document.querySelectorAll('#books .book[data-available="true"]').length;
  console.log("2:", availableCount);

  const issued = [...document.querySelectorAll('#books .book[data-available="false"] .title')]
    .map(td => td.textContent);
  console.log("3:", issued);

  const fantasy = [...document.querySelectorAll('#books .book[data-genre="Фантастика"]')]
    .map(row => row.querySelector(".title").textContent);
  console.log("4:", fantasy);

  const bulgakov = [...document.querySelectorAll("#books .book")]
    .filter(row => row.querySelector(".author").textContent.includes("Булгаков"))
    .map(row => row.querySelector(".title").textContent);
  console.log("5:", bulgakov);

  const lastRow = document.querySelector("#books tbody tr:last-child");
  console.log("6:", lastRow.querySelector(".title").textContent);

  const evenRows = [...document.querySelectorAll("#books tbody tr:nth-child(even)")]
    .map(row => row.dataset.id);
  console.log("7:", evenRows);

  const sortable = [...document.querySelectorAll("#books th[data-sort]")]
    .map(th => th.textContent);
  console.log("8:", sortable);

  const anchorLinks = [...document.querySelectorAll('a[href^="#"]')]
    .map(a => a.getAttribute("href"));
  console.log("9:", anchorLinks);

  const required = [...document.querySelectorAll("#add-form [required]")]
    .map(el => el.name);
  console.log("10:", required);

  function titlesByGenre(genre) {
    return [...document.querySelectorAll(`#books .book[data-genre="${genre}"] .title`)]
      .map(td => td.textContent);
  }
  console.log(titlesByGenre("Роман"));
  console.log(titlesByGenre("Фантастика"));
  console.log(titlesByGenre("Повесть"));
})();


// 1.5
(() => {
  document.getElementById("books").tBodies[0].innerHTML = "";
  console.log('Способ 1, getElementsByName("book").length:', document.getElementsByName("book").length);
})();

// 1.5
(() => {
  const tbody = document.getElementById("books").tBodies[0];
  Array.from(tbody.rows).forEach(row => row.remove());
  console.log('Способ 2, getElementsByName("book").length:', document.getElementsByName("book").length);
})();