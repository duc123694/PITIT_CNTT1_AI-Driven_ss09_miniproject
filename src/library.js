const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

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

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const m = /^PM(\d+)$/i.exec(loan.code);
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function cmdBorrow(params) {
  const rawBook = String(params[1] || '').trim();
  const rawReader = String(params[2] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find((b) => b.code.toUpperCase() === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find((r) => r.code.toUpperCase() === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentToday = today();
  const readerActiveLoans = loans.filter(
    (loan) => loan.reader === reader.code && loan.return_date === null
  );

  const hasOverdue = readerActiveLoans.some((loan) => loan.due_date < currentToday);
  if (hasOverdue) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (readerActiveLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loanCode = nextLoanCode(loans);
  const dueDate = addDays(currentToday, 14);
  loans.push({
    code: loanCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentToday,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

function cmdReturn(params) {
  const rawLoan = String(params[1] || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find((l) => l.code.toUpperCase() === normalizeCode(rawLoan));
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentToday = today();
  loan.return_date = currentToday;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentToday);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
  };
}

function cmdOverdue() {
  const currentToday = today();
  const loans = readData('loans');
  const overdueLoans = loans
    .filter((loan) => loan.return_date === null && loan.due_date < currentToday)
    .sort((a, b) => {
      if (a.due_date !== b.due_date) return a.due_date.localeCompare(b.due_date);
      return a.code.localeCompare(b.code);
    });

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdueLoans.map((loan) => {
      const lateDays = daysBetween(loan.due_date, currentToday);
      return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
    }),
  };
}

function stripAccents(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

function cmdSearch(params) {
  const rawKeyword = params.slice(1).join(' ').trim();
  if (!rawKeyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const needle = stripAccents(rawKeyword);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (b) => stripAccents(b.name).includes(needle) || stripAccents(b.author).includes(needle)
  );

  if (matched.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawKeyword}"`] };
  }

  return {
    code: 0,
    lines: matched.map((book) => formatBookLine(book, loans)),
  };
}

module.exports = {
  normalizeCode,
  availableCopies,
  formatBookLine,
  cmdBooks,
  nextLoanCode,
  cmdBorrow,
  cmdReturn,
  cmdOverdue,
  stripAccents,
  cmdSearch,
};
