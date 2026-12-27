const STORAGE_KEY = 'spendwise-expenses';

const form = document.getElementById('expense-form');
const nameInput = document.getElementById('name');
const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const errorEl = document.getElementById('error');
const listEl = document.getElementById('expense-list');
const totalEl = document.getElementById('total');
const emptyStateEl = document.getElementById('empty-state');

let expenses = loadExpenses();

function loadExpenses() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.category === 'string' &&
        typeof item.amount === 'number' &&
        Number.isFinite(item.amount) &&
        item.amount > 0
    );
  } catch (err) {
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) {
    showError('Could not save data to localStorage.');
  }
}

function formatMoney(value) {
  return '₹' + value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function showError(message) {
  errorEl.textContent = message;
}

function render() {
  listEl.textContent = '';
  let total = 0;

  expenses.forEach((expense) => {
    total += expense.amount;

    const li = document.createElement('li');
    li.className = 'expense-item';

    const info = document.createElement('div');
    info.className = 'expense-info';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'expense-name';
    nameSpan.textContent = expense.name;

    const categorySpan = document.createElement('span');
    categorySpan.className = 'expense-category';
    categorySpan.textContent = expense.category;

    info.append(nameSpan, categorySpan);

    const right = document.createElement('div');
    right.className = 'expense-right';

    const amountSpan = document.createElement('span');
    amountSpan.className = 'expense-amount';
    amountSpan.textContent = formatMoney(expense.amount);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete ' + expense.name);
    deleteBtn.addEventListener('click', () => deleteExpense(expense.id));

    right.append(amountSpan, deleteBtn);
    li.append(info, right);
    listEl.appendChild(li);
  });

  totalEl.textContent = formatMoney(total);
  emptyStateEl.hidden = expenses.length > 0;
}

function addExpense(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const rawAmount = amountInput.value.trim();
  const amount = Number(rawAmount);
  const category = categorySelect.value;

  showError('');

  if (!name) {
    showError('Please enter an expense name.');
    nameInput.focus();
    return;
  }

  if (!rawAmount || !Number.isFinite(amount) || amount <= 0) {
    showError('Please enter a valid amount greater than 0.');
    amountInput.focus();
    return;
  }

  if (!category) {
    showError('Please select a category.');
    categorySelect.focus();
    return;
  }

  expenses.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: name,
    amount: Math.round(amount * 100) / 100,
    category: category
  });

  saveExpenses();
  render();
  form.reset();
  nameInput.focus();
}

function deleteExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses();
  render();
}

form.addEventListener('submit', addExpense);

render();
