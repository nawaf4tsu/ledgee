const whoUsername = document.getElementById('whoUsername');
const logoutBtn = document.getElementById('logoutBtn');
const oldBalanceAmount = document.getElementById('oldBalanceAmount');
const dailyAmountEl = document.getElementById('dailyAmount');
const asOfDate = document.getElementById('asOfDate');
const ledgerBody = document.getElementById('ledgerBody');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');

const addIncomeBtn = document.getElementById('addIncomeBtn');
const dailyExpenseBtn = document.getElementById('dailyExpenseBtn');
const oldExpenseBtn = document.getElementById('oldExpenseBtn');

const modalOverlay = document.getElementById('modalOverlay');
const modalForm = document.getElementById('modalForm');
const modalDate = document.getElementById('modalDate');
const modalAmount = document.getElementById('modalAmount');
const modalNote = document.getElementById('modalNote');
const modalTitle = document.getElementById('modalTitle');
const modalSub = document.getElementById('modalSub');
const modalIcon = document.getElementById('modalIcon');
const modalCancelBtn = document.getElementById('modalCancelBtn');

let openingBalance = 0;
let modalMode = 'income'; // 'income' | 'daily' | 'old'

// Income adds to the Daily Amount bucket.
// "Paid from Daily Amount" subtracts from the Daily Amount bucket only.
// "Paid from Old Amount" subtracts from the Old Balance bucket only.
const MODAL_CONFIG = {
  income: { title: 'Add income', sub: 'Record a sale or other income — added to Daily Amount.', icon: '＋', bg: 'var(--income-bg)', color: 'var(--income)' },
  daily:  { title: 'Paid from Daily Amount', sub: "Expense paid out of today's cash — subtracted from Daily Amount.", icon: '💵', bg: 'var(--daily-bg)', color: 'var(--daily)' },
  old:    { title: 'Paid from Old Amount', sub: 'Expense paid from savings — subtracted from Old Balance.', icon: '🏦', bg: 'var(--old-bg)', color: 'var(--old)' }
};

function inr(amount) {
  return amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
}
function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function showToast(msg, isError) {
  toast.textContent = msg;
  toast.classList.toggle('error', !!isError);
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
function todayStr() {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

// ---------- Modal ----------
function openModal(mode) {
  modalMode = mode;
  const cfg = MODAL_CONFIG[mode];
  modalTitle.textContent = cfg.title;
  modalSub.textContent = cfg.sub;
  modalIcon.textContent = cfg.icon;
  modalIcon.style.background = cfg.bg;
  modalIcon.style.color = cfg.color;
  modalDate.value = todayStr(); // defaults to today, but user can change it
  modalAmount.value = '';
  modalNote.value = '';
  modalOverlay.classList.add('show');
  setTimeout(() => modalAmount.focus(), 50);
}
function closeModal() {
  modalOverlay.classList.remove('show');
}
addIncomeBtn.addEventListener('click', () => openModal('income'));
dailyExpenseBtn.addEventListener('click', () => openModal('daily'));
oldExpenseBtn.addEventListener('click', () => openModal('old'));
modalCancelBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

modalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amount = Number(modalAmount.value);
  if (!amount || amount <= 0) {
    showToast('Enter a valid amount', true);
    return;
  }
  if (!modalDate.value) {
    showToast('Pick a date', true);
    return;
  }

  const payload = {
    date: modalDate.value,
    type: modalMode === 'income' ? 'income' : 'expense',
    amount,
    note: modalNote.value.trim()
  };
  if (modalMode !== 'income') payload.source = modalMode; // 'daily' or 'old'

  try {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not add entry', true);
      return;
    }
    closeModal();
    showToast('Entry added to the ledger');
    loadTransactions();
  } catch (err) {
    showToast('Could not reach the server', true);
  }
});

// ---------- Session / data loading ----------
async function checkSession() {
  const res = await fetch('/api/auth/me');
  const data = await res.json();
  if (!data.loggedIn) {
    window.location.href = 'login.html';
    return null;
  }
  whoUsername.textContent = data.username;
  openingBalance = data.openingBalance || 0;
  return data;
}

function renderLedger(transactions) {
  ledgerBody.innerHTML = '';
  emptyState.style.display = transactions.length === 0 ? 'block' : 'none';

  let runningOld = openingBalance;
  let runningDaily = 0;

  const rows = transactions.map(tx => {
    if (tx.type === 'income') {
      runningDaily += tx.amount;
    } else if (tx.source === 'old') {
      runningOld -= tx.amount;
    } else {
      // 'daily' source (or legacy entries without a source) hit Daily Amount
      runningDaily -= tx.amount;
    }
    return { tx, runningOld, runningDaily };
  });

  rows.slice().reverse().forEach(({ tx, runningOld, runningDaily }) => {
    const tr = document.createElement('tr');
    const sourceBadge = tx.source ? `<span class="badge ${tx.source}">${tx.source === 'daily' ? 'Daily' : 'Old'}</span>` : '';
    tr.innerHTML = `
      <td>${fmtDate(tx.date)}</td>
      <td class="note-cell">${sourceBadge}${tx.note ? escapeHtml(tx.note) : '—'}</td>
      <td class="amt ${tx.type}">${tx.type === 'income' ? '+' : '-'}${inr(tx.amount)}</td>
      <td class="amt running">${inr(runningOld)}</td>
      <td class="amt running">${inr(runningDaily)}</td>
      <td><button class="del-btn" title="Delete entry" data-id="${tx._id}">✕</button></td>
    `;
    ledgerBody.appendChild(tr);
  });

  const finalOld = rows.length ? rows[rows.length - 1].runningOld : openingBalance;
  const finalDaily = rows.length ? rows[rows.length - 1].runningDaily : 0;
  updateBalanceDisplay(finalOld, finalDaily);

  document.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteEntry(btn.dataset.id));
  });
}

function updateBalanceDisplay(oldBal, dailyAmt) {
  oldBalanceAmount.textContent = inr(oldBal);
  oldBalanceAmount.classList.toggle('positive', oldBal >= 0);
  oldBalanceAmount.classList.toggle('negative', oldBal < 0);

  dailyAmountEl.textContent = inr(dailyAmt);
  dailyAmountEl.classList.toggle('positive', dailyAmt >= 0);
  dailyAmountEl.classList.toggle('negative', dailyAmt < 0);

  asOfDate.textContent = `as of ${fmtDate(new Date())}`;
}

async function loadTransactions() {
  const res = await fetch('/api/transactions');
  if (res.status === 401) {
    window.location.href = 'login.html';
    return;
  }
  const transactions = await res.json();
  renderLedger(transactions);
}

async function deleteEntry(id) {
  if (!confirm('Delete this entry?')) return;
  try {
    const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not delete entry', true);
      return;
    }
    showToast('Entry deleted');
    loadTransactions();
  } catch (err) {
    showToast('Could not reach the server', true);
  }
}

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'login.html';
});

(async function init() {
  const session = await checkSession();
  if (session) loadTransactions();
})();
