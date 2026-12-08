class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 5.3, 5.4
  async load() {
    const saved = localStorage.getItem("library");
    
    if (saved) {
      const data = JSON.parse(saved);
      this.books = data.books;
      this.users = data.users;
      this.loans = data.loans;
      
      if (data.currentUserId) {
        this.currentUser = this.users.find(u => u.id === data.currentUserId) || null;
      }
      return;
    }

    const res = await fetch("seed.json");
    if (!res.ok) {
      throw new Error(`Ошибка сервера: ${res.status}`);
    }
    const data = await res.json();
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
  }

  // 5.4
  save() {
    const data = {
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    };
    localStorage.setItem("library", JSON.stringify(data));
  }

  // 4.3
  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
  }

  // 4.3
  logout() {
    this.currentUser = null;
    this.save();
  }

  // 4.4
  addBook(data) {
    const title = String(data.title || "").trim();
    const author = String(data.author || "").trim();
    const year = Number(data.year);
    const genre = String(data.genre || "");

    if (title.length < 2) throw new Error("Название должно быть от 2 символов");
    if (!author) throw new Error("Автор не может быть пустым");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) throw new Error("Год должен быть целым числом от 1450 до 2026");
    if (!["Роман", "Фантастика", "Повесть"].includes(genre)) throw new Error("Неверный жанр");

    const maxId = this.books.length > 0 ? Math.max(...this.books.map(b => b.id)) : 0;
    this.books.push({
      id: maxId + 1,
      title: title,
      author: author,
      year: year,
      genre: genre,
      available: data.available === "on" || data.available === true,
      rating: 0
    });
    this.save();
  }

  // 4.5
  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    const maxId = this.loans.length > 0 ? Math.max(...this.loans.map(l => l.id)) : 0;
    
    this.loans.push({
      id: maxId + 1,
      userId: this.currentUser.id,
      bookId: bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    });
    
    book.available = false;
    this.save();
  }

  // 4.5
  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }

  // 4.5
  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }

  // 4.5
  returnBook(loanId) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    if (loan.returnedAt) throw new Error("Книга уже возвращена");
    
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) book.available = true;
    this.save();
  }

  // 4.5
  rateLoan(loanId, rating) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    loan.rating = Number(rating);
    this.save();
  }
}