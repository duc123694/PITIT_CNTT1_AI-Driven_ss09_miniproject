const { readData } = require('./store');

function normalizeCode(s) {
  return String(s || '').trim().toUpperCase();
}

function availableCopies(book, loans) {
  const activeCount = loans.filter(
    (loan) => loan.book === book.code && loan.return_date === null
  ).length;
  return book.copies - activeCount;
}

function formatBookLine(book, loans) {
  const avail = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${avail}/${book.copies}`;
}

function cmdBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return {
    code: 0,
    lines: books.map((book) => formatBookLine(book, loans)),
  };
}

module.exports = {
  normalizeCode,
  availableCopies,
  formatBookLine,
  cmdBooks,
};
