const $ = s => document.querySelector(s);
const KEY_B = 'lms_books', KEY_T = 'lms_transactions', FINE = 2;
const CATS = ['Fiction','Science','Technology','History','Self-Help','Other'];
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const diff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const sample = [
  ['B101','Clean Code','Robert C. Martin','Technology',5],['B102','Introduction to Algorithms','Thomas H. Cormen','Technology',3],
  ['B103','A Brief History of Time','Stephen Hawking','Science',4],['B104','Wings of Fire','A.P.J. Abdul Kalam','Self-Help',6],
  ['B105','The Discovery of India','Jawaharlal Nehru','History',2],['B106','Godan','Munshi Premchand','Fiction',3],
  ['B107','The Selfish Gene','Richard Dawkins','Science',2],['B108','Sapiens','Yuval Noah Harari','History',4]
].map(([id,title,author,category,qty]) => ({id,title,author,category,qty,available:qty}));
let books = read(KEY_B, null), tx = read(KEY_T, []);
if (!books) books = sample;
function save() { localStorage.setItem(KEY_B, JSON.stringify(books)); localStorage.setItem(KEY_T, JSON.stringify(tx)); }
save();

const due = t => t.dueDate || addDays(t.issueDate, 14);
const overdue = t => t.status === 'Issued' && today() > due(t);
const fineAt = (t, d) => Math.max(0, diff(due(t), d)) * FINE;
const state = t => t.status === 'Returned' ? 'Returned' : overdue(t) ? 'Overdue' : 'Issued';
const badge = (txt, c) => `<span class="badge ${c}">${txt}</span>`;
const stBadge = t => { const s = state(t); return badge(s, s === 'Returned' ? 'green' : s === 'Overdue' ? 'red' : 'blue'); };
const empty = (n, m) => `<tr><td class="empty" colspan="${n}">${m}</td></tr>`;
const cover = b => { let h = 0; for (const c of b.id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<span class="cover" style="background:linear-gradient(135deg,hsl(${h},70%,55%),hsl(${(h+50)%360},70%,40%))">${esc(b.title[0].toUpperCase())}</span>`; };
function toast(m, t = 'ok') { const e = $('#toast'); e.textContent = m; e.className = 'toast show ' + t; clearTimeout(toast.i); toast.i = setTimeout(() => e.className = 'toast', 3000); }
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; a.click(); URL.revokeObjectURL(a.href); }

// Navigation
const info = {dashboard:['Dashboard','Overview of your library'],books:['All Books','Search, filter and manage the catalogue'],add:['Add Book','Add a new title to the catalogue'],issue:['Issue Book','Lend a book to a student'],return:['Return Book','Book returns and fines'],history:['Transaction History','Every issue and return']};
function show(v) {
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('active', e.id === v));
  document.querySelectorAll('.nav').forEach(n => n.classList.toggle('active', n.dataset.view === v));
  $('#title').textContent = info[v][0]; $('#sub').textContent = info[v][1]; $('#sidebar').classList.remove('open'); scrollTo(0, 0);
}
document.querySelectorAll('.nav').forEach(n => n.onclick = () => show(n.dataset.view));
$('#menu').onclick = () => $('#sidebar').classList.toggle('open');
$('#dateChip').textContent = new Date().toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short', year:'numeric'});
$('#gSearch').onkeydown = e => { if (e.key === 'Enter') { $('#q').value = e.target.value; show('books'); renderBooks(); } };
['aCat','eCat'].forEach(id => $('#' + id).innerHTML = (id === 'aCat' ? '<option value="">Select category</option>' : '') + CATS.map(c => `<option>${c}</option>`).join(''));

// Render
function renderDashboard() {
  const total = books.reduce((s, b) => s + b.qty, 0), avail = books.reduce((s, b) => s + b.available, 0), out = total - avail;
  const od = tx.filter(overdue);
  $('#sTotal').textContent = total; $('#sAvail').textContent = avail; $('#sIssued').textContent = out;
  $('#sRecords').textContent = books.length; $('#sOverdue').textContent = od.length;
  const pct = total ? Math.round(out / total * 100) : 0;
  $('#util').style.width = pct + '%'; $('#utilTxt').textContent = pct + '% of copies are currently issued';
  const by = {}; books.forEach(b => by[b.category] = (by[b.category] || 0) + b.qty);
  $('#cats').innerHTML = Object.keys(by).length ? Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, n]) =>
    `<div class="cat"><span>${esc(c)}</span><div class="bar"><span style="width:${n / total * 100}%"></span></div><b>${n}</b></div>`).join('') : '<p class="mute">No books yet.</p>';
  $('#overdue').innerHTML = od.length ? od.map(t => `<div class="od"><div>${esc(t.title)}<small>${esc(t.student)} (${esc(t.sid)})</small></div><div>${badge(diff(due(t), today()) + ' days late', 'red')}<small>Fine Rs.${fineAt(t, today())}</small></div></div>`).join('') : '<p class="mute">Nothing overdue. 🎉</p>';
  const r = tx.slice().reverse().slice(0, 5);
  $('#recent').innerHTML = r.length ? r.map(t => `<tr><td>${esc(t.title)}</td><td>${esc(t.student)} (${esc(t.sid)})</td><td>${t.issueDate}</td><td>${due(t)}</td><td>${stBadge(t)}</td></tr>`).join('') : empty(5, 'No books issued yet.');
  const open = tx.filter(t => t.status === 'Issued').length;
  $('#retCount').textContent = open; $('#retCount').style.display = open ? 'inline' : 'none';
}
function renderCats() {
  const cur = $('#cat').value, cs = [...new Set(books.map(b => b.category))].sort();
  $('#cat').innerHTML = '<option value="">All categories</option>' + cs.map(c => `<option>${esc(c)}</option>`).join('');
  $('#cat').value = cs.includes(cur) ? cur : '';
}
function renderBooks() {
  const q = $('#q').value.trim().toLowerCase(), c = $('#cat').value, a = $('#avl').value;
  const l = books.filter(b => (!c || b.category === c) && (!a || (a === 'in') === b.available > 0) &&
    (!q || [b.title, b.author, b.id].some(x => x.toLowerCase().includes(q))));
  $('#bookRows').innerHTML = l.length ? l.map(b => `<tr><td><div class="bk">${cover(b)}<div>${esc(b.title)}<small>${esc(b.author)}</small></div></div></td>
    <td>${esc(b.id)}</td><td>${esc(b.category)}</td><td>${b.qty}</td><td>${b.available}</td><td>${b.qty - b.available}</td>
    <td>${b.available > 0 ? badge('Available', 'green') : badge('Unavailable', 'red')}</td>
    <td><div class="actions">${b.available > 0 ? `<button class="sm" data-act="issue" data-id="${esc(b.id)}">Issue</button>` : ''}
    <button class="sm soft" data-act="edit" data-id="${esc(b.id)}">Edit</button><button class="sm danger" data-act="del" data-id="${esc(b.id)}">Delete</button></div></td></tr>`).join('') : empty(8, 'No books match your search.');
}
function renderIssue() {
  const cur = $('#iBook').value;
  $('#iBook').innerHTML = '<option value="">Select a book</option>' + books.filter(b => b.available > 0).map(b => `<option value="${esc(b.id)}">${esc(b.title)} (${esc(b.id)})</option>`).join('');
  $('#iBook').value = books.some(b => b.id === cur && b.available > 0) ? cur : ''; bookInfo();
}
function bookInfo() {
  const b = books.find(x => x.id === $('#iBook').value);
  $('#iInfo').textContent = b ? `${b.title} by ${b.author} - ${b.available} of ${b.qty} copies available` : 'Pick a book to see availability.';
}
function renderReturn() {
  const o = tx.filter(t => t.status === 'Issued');
  $('#returnRows').innerHTML = o.length ? o.map(t => `<tr><td>${esc(t.title)} (${esc(t.bookId)})</td><td>${esc(t.student)} (${esc(t.sid)})</td><td>${t.issueDate}</td>
    <td>${due(t)} ${overdue(t) ? badge('Overdue', 'red') : ''}</td><td><input type="date" id="rd-${t.tid}" data-fine="${t.tid}" value="${today()}"></td>
    <td id="fine-${t.tid}">Rs.${fineAt(t, today())}</td><td><button class="sm" data-act="ret" data-id="${t.tid}">Return</button></td></tr>`).join('') : empty(7, 'No books are currently issued.');
}
function renderHistory() {
  const q = $('#hq').value.trim().toLowerCase(), s = $('#hst').value;
  const l = tx.slice().reverse().filter(t => (!s || state(t) === s) && (!q || [t.title, t.bookId, t.student, t.sid].some(x => x.toLowerCase().includes(q))));
  $('#histRows').innerHTML = l.length ? l.map(t => `<tr><td>${esc(t.title)} (${esc(t.bookId)})</td><td>${esc(t.student)} (${esc(t.sid)})</td><td>${t.issueDate}</td><td>${due(t)}</td>
    <td>${t.returnDate || '-'}</td><td>${t.status === 'Returned' ? 'Rs.' + (t.fine || 0) : '-'}</td><td>${stBadge(t)}</td></tr>`).join('') : empty(7, 'No transactions found.');
}
function render() { renderDashboard(); renderCats(); renderBooks(); renderIssue(); renderReturn(); renderHistory(); }

// Add
$('#addForm').onsubmit = e => {
  e.preventDefault();
  const title = $('#aTitle').value.trim(), author = $('#aAuthor').value.trim(), id = $('#aId').value.trim().toUpperCase(), category = $('#aCat').value, qty = Number($('#aQty').value);
  if (!title || !author || !id || !category || $('#aQty').value === '') return toast('Please fill in all fields.', 'err');
  if (!/^[A-Z0-9-]+$/.test(id)) return toast('Book ID can only have letters, numbers and hyphens.', 'err');
  if (!Number.isInteger(qty) || qty < 1) return toast('Quantity must be a whole number, at least 1.', 'err');
  if (books.some(b => b.id === id)) return toast('Book ID ' + id + ' already exists.', 'err');
  books.push({id, title, author, category, qty, available: qty}); save(); render(); e.target.reset(); toast('Book added successfully.');
};

// Issue
$('#iDate').value = today(); $('#iBook').onchange = bookInfo;
$('#issueForm').onsubmit = e => {
  e.preventDefault();
  const b = books.find(x => x.id === $('#iBook').value), student = $('#iName').value.trim(), sid = $('#iSid').value.trim().toUpperCase(), date = $('#iDate').value;
  if (!b) return toast('Please select a book.', 'err');
  if (student.length < 2 || !/^[A-Za-z .]+$/.test(student)) return toast('Enter a valid student name (letters only).', 'err');
  if (!/^[A-Z0-9-]{3,}$/.test(sid)) return toast('Enter a valid student ID (3+ letters or numbers).', 'err');
  if (!date) return toast('Please choose an issue date.', 'err');
  if (b.available < 1) return toast('This book is not available.', 'err');
  if (tx.some(t => t.status === 'Issued' && t.bookId === b.id && t.sid === sid)) return toast('This student already has this book.', 'err');
  b.available--;
  tx.push({tid: Date.now(), bookId: b.id, title: b.title, student, sid, issueDate: date, dueDate: addDays(date, Number($('#iDays').value)), returnDate: '', fine: 0, status: 'Issued'});
  save(); render(); e.target.reset(); $('#iDate').value = today(); $('#iDays').value = 14; toast('Book issued. Due on ' + tx[tx.length - 1].dueDate + '.');
};

// Table actions
document.addEventListener('click', e => {
  const x = e.target.closest('[data-act]'); if (!x) return;
  const id = x.dataset.id, act = x.dataset.act;
  if (act === 'issue') { show('issue'); $('#iBook').value = id; bookInfo(); }
  if (act === 'edit') { const b = books.find(k => k.id === id); $('#eId').value = id; $('#eTitle').value = b.title; $('#eAuthor').value = b.author; $('#eCat').value = b.category; $('#eQty').value = b.qty; $('#modal').classList.add('open'); }
  if (act === 'del') deleteBook(id);
  if (act === 'ret') returnBook(Number(id));
});
document.addEventListener('input', e => { const t = tx.find(k => k.tid == e.target.dataset.fine); if (t) $('#fine-' + t.tid).textContent = e.target.value ? 'Rs.' + fineAt(t, e.target.value) : '-'; });

function returnBook(tid) {
  const t = tx.find(x => x.tid === tid), d = $('#rd-' + tid).value;
  if (!t || t.status !== 'Issued') return toast('Record not found.', 'err');
  if (!d) return toast('Please choose a return date.', 'err');
  if (d < t.issueDate) return toast('Return date cannot be before the issue date.', 'err');
  const b = books.find(k => k.id === t.bookId); if (b && b.available < b.qty) b.available++;
  t.status = 'Returned'; t.returnDate = d; t.fine = fineAt(t, d); save(); render();
  toast(t.fine ? `Returned. Late fine: Rs.${t.fine}` : 'Book returned successfully.');
}
function deleteBook(id) {
  const b = books.find(x => x.id === id); if (!b) return;
  if (b.available < b.qty) return toast('Cannot delete: copies of this book are currently issued.', 'err');
  if (!confirm('Delete "' + b.title + '"? This cannot be undone.')) return;
  books = books.filter(x => x.id !== id); save(); render(); toast('Book deleted.');
}

// Edit modal
const closeModal = () => $('#modal').classList.remove('open');
$('#eCancel').onclick = closeModal; $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#eForm').onsubmit = e => {
  e.preventDefault();
  const b = books.find(x => x.id === $('#eId').value), title = $('#eTitle').value.trim(), author = $('#eAuthor').value.trim(), qty = Number($('#eQty').value), out = b.qty - b.available;
  if (!title || !author) return toast('Title and author are required.', 'err');
  if (!Number.isInteger(qty) || qty < 1) return toast('Quantity must be a whole number, at least 1.', 'err');
  if (qty < out) return toast(`Quantity cannot be less than the ${out} copies currently issued.`, 'err');
  Object.assign(b, {title, author, category: $('#eCat').value, qty, available: qty - out});
  tx.forEach(t => { if (t.bookId === b.id) t.title = title; });
  save(); render(); closeModal(); toast('Book updated.');
};

// Filters, export, reset
['q','cat','avl'].forEach(i => $('#' + i).addEventListener('input', renderBooks));
['hq','hst'].forEach(i => $('#' + i).addEventListener('input', renderHistory));
$('#csv').onclick = () => {
  if (!tx.length) return toast('No transactions to export.', 'err');
  const q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const rows = [['Book ID','Title','Student','Student ID','Issued','Due','Returned','Fine','Status'], ...tx.map(t => [t.bookId, t.title, t.student, t.sid, t.issueDate, due(t), t.returnDate, t.fine || 0, state(t)])];
  download('transactions.csv', rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv'); toast('CSV downloaded.');
};
$('#backup').onclick = () => { download('library-backup.json', JSON.stringify({books, transactions: tx}, null, 2), 'application/json'); toast('Backup downloaded.'); };
$('#reset').onclick = () => { if (!confirm('Reset everything to the sample data? All your books and records will be lost.')) return; books = JSON.parse(JSON.stringify(sample)); tx = []; save(); render(); show('dashboard'); toast('Demo data restored.'); };

show('dashboard'); render();
