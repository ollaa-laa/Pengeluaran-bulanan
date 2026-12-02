/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 */

// 1. Variabel Global (Kriteria 1 & 2)
let transactions = [];
let isEditMode = false;
let editTransactionId = null;

// Kunci untuk Web Storage
const STORAGE_KEY = 'EXPENSE_TRACKER_DATA';
const RENDER_EVENT = 'render-apps'; // Custom event (Kriteria 2 - Advanced)

// 2. Fungsi Utilitas: Menghasilkan ID Unik (Kriteria 1)
function generateId() {
  return +new Date();
}

// 3. Mengecek dukungan Web Storage
function isStorageExist() {
  if (typeof (Storage) === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

// 4. Inisialisasi Aplikasi Saat DOM Selesai Dimuat
document.addEventListener('DOMContentLoaded', function () {
  const submitForm = document.getElementById('transactionForm');
  
  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();
    
    // Jika dalam mode edit, simpan perubahan. Jika tidak, tambah data baru.
    if (isEditMode) {
      updateTransaction(editTransactionId);
    } else {
      addTransaction();
    }
  });

  // Memuat data dari local storage saat halaman pertama kali dibuka
  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

// ========================================================
// 5. Fungsi Menambah Transaksi (Kriteria 1)
// ========================================================
function addTransaction() {
  const titleInput = document.getElementById('transactionFormTitleInput').value.trim();
  const amountInput = Number(document.getElementById('transactionFormAmountInput').value);
  const dateInput = document.getElementById('transactionFormDateInput').value;
  const typeInput = document.getElementById('transactionFormTypeSelect').value;

  // Validasi Input (Kriteria 1 - Skilled)
  if (titleInput === '') {
    alert('Keterangan transaksi tidak boleh kosong!');
    return; // Hentikan eksekusi
  }
  if (amountInput < 1) {
    alert('Nominal uang tidak boleh kurang dari 1 rupiah!');
    return; // Hentikan eksekusi
  }

  // Membuat objek transaksi baru
  const transactionObject = {
    id: generateId(),
    title: titleInput,
    amount: amountInput,
    date: dateInput,
    type: typeInput
  };

  // Masukkan ke array global
  transactions.push(transactionObject);

  // Perbarui tampilan & simpan data
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();

  // Kosongkan form kembali ke mode awal
  document.getElementById('transactionForm').reset();
}

// ========================================================
// 6. Mengelola Penyimpanan Data / Web Storage (Kriteria 2)
// ========================================================
function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(transactions);
    localStorage.setItem(STORAGE_KEY, parsed);
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    transactions = data;
  }
  // Setelah data dimuat, langsung picu render
  document.dispatchEvent(new Event(RENDER_EVENT));
}

// ========================================================
// 7. Membuat Elemen Kartu Transaksi Sesuai Syarat Dicoding
// ========================================================
function makeTransactionCard(transaction) {
  // Container utama
  const container = document.createElement('div');
  container.classList.add('tracker-transaction-item');
  container.setAttribute('data-testid', 'transactionItem');

  // Judul
  const title = document.createElement('h3');
  title.classList.add('tracker-transaction-item__title');
  title.setAttribute('data-testid', 'transactionItemTitle');
  title.innerText = transaction.title;

  // Nominal
  const amount = document.createElement('p');
  amount.setAttribute('data-testid', 'transactionItemAmount');
  amount.innerText = `Nominal: Rp${transaction.amount}`;

  // Tanggal
  const date = document.createElement('p');
  date.setAttribute('data-testid', 'transactionItemDate');
  date.innerText = `Tanggal: ${transaction.date}`;

  // Tipe
  const type = document.createElement('p');
  type.setAttribute('data-testid', 'transactionItemType');
  type.innerText = `Tipe: ${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`;

  // Container kiri untuk membungkus teks (agar rapi secara CSS)
  const leftDiv = document.createElement('div');
  leftDiv.classList.add('tracker-transaction-item__detail');
  leftDiv.append(title, amount, date, type);

  // Container untuk Tombol-Tombol
  const actionContainer = document.createElement('div');
  actionContainer.classList.add('tracker-transaction-item__actions');

  // Tombol Ubah Tipe (Kriteria 3 - Basic)
  const btnUbahTipe = document.createElement('button');
  btnUbahTipe.classList.add('tracker-transaction-item__btn');
  btnUbahTipe.setAttribute('data-testid', 'transactionItemEditTypeButton');
  btnUbahTipe.innerText = 'Ubah Tipe';
  btnUbahTipe.addEventListener('click', function() {
    // Kita panggil fungsi ubah tipe (akan kita buat nanti)
    changeTransactionType(transaction.id);
  });

  // Tombol Hapus (Kriteria 2 - Basic)
  const btnHapus = document.createElement('button');
  btnHapus.classList.add('tracker-transaction-item__btn');
  btnHapus.setAttribute('data-testid', 'transactionItemDeleteButton');
  btnHapus.innerText = 'Hapus';
  btnHapus.addEventListener('click', function() {
    // Kita panggil fungsi hapus (akan kita buat nanti)
    deleteTransaction(transaction.id);
  });

  // Tombol Edit Data (Kriteria 2 - Skilled)
  const btnEdit = document.createElement('button');
  btnEdit.classList.add('tracker-transaction-item__btn');
  btnEdit.innerText = 'Edit Data';
  btnEdit.addEventListener('click', function() {
    // Kita panggil fungsi edit (akan kita buat nanti)
    editTransaction(transaction.id);
  });

  actionContainer.append(btnUbahTipe, btnEdit, btnHapus);
  container.append(leftDiv, actionContainer);

  return container;
}

// ========================================================
// 8. Menampilkan Data ke Layar (Event Listener Render)
// ========================================================
document.addEventListener(RENDER_EVENT, function () {
  const incomeList = document.getElementById('incomeList');
  const expenseList = document.getElementById('expenseList');

  // Kosongkan kontainer setiap kali render diulang
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  let totalIncome = 0;
  let totalExpense = 0;

  for (const transaction of transactions) {
    const transactionElement = makeTransactionCard(transaction);

    // Kriteria 1 (Basic): Pemisahan kategori
    if (transaction.type === 'income') {
      totalIncome += transaction.amount;
      incomeList.append(transactionElement);
    } else {
      totalExpense += transaction.amount;
      expenseList.append(transactionElement);
    }
  }

  // Kriteria 1 (Advanced): Update Panel Dasbor Dinamis
  const totalBalance = totalIncome - totalExpense;
  document.querySelector('.tracker-summary__balance-amount').innerText = `Rp ${totalBalance}`;
  document.querySelector('.tracker-summary__stat-amount--income').innerText = `Rp ${totalIncome}`;
  document.querySelector('.tracker-summary__stat-amount--expense').innerText = `Rp ${totalExpense}`;
});

// ========================================================
// 9. Fungsi Hapus Transaksi (Kriteria 2 - Basic)
// ========================================================
function deleteTransaction(id) {
  // Cari posisi (index) data di dalam array berdasarkan ID
  const targetIndex = transactions.findIndex(t => t.id === id);
  if (targetIndex === -1) return; // Kalau tidak ketemu, hentikan

  // Hapus 1 data dari array di posisi tersebut
  transactions.splice(targetIndex, 1);
  
  // Perbarui tampilan dan simpan data terbaru
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// ========================================================
// 10. Fungsi Ubah Tipe (Kriteria 3 - Basic)
// ========================================================
function changeTransactionType(id) {
  // Cari datanya
  const targetTransaction = transactions.find(t => t.id === id);
  if (!targetTransaction) return;

  // Jika income jadikan expense, dan sebaliknya
  targetTransaction.type = targetTransaction.type === 'income' ? 'expense' : 'income';
  
  // Perbarui tampilan dan simpan
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// ========================================================
// 11. Fungsi Edit Transaksi (Kriteria 2 - Skilled & Advanced)
// ========================================================
function editTransaction(id) {
  const targetTransaction = transactions.find(t => t.id === id);
  if (!targetTransaction) return;

  // Tarik data dari objek dan masukkan ke dalam input form
  document.getElementById('transactionFormTitleInput').value = targetTransaction.title;
  document.getElementById('transactionFormAmountInput').value = targetTransaction.amount;
  document.getElementById('transactionFormDateInput').value = targetTransaction.date;
  document.getElementById('transactionFormTypeSelect').value = targetTransaction.type;

  // Aktifkan mode edit
  isEditMode = true;
  editTransactionId = id;

  // Ubah teks tombol submit agar pengguna tahu sedang dalam mode edit
  document.querySelector('[data-testid="transactionFormSubmitButton"]').innerText = 'Simpan Perubahan';
}

function updateTransaction(id) {
  const targetIndex = transactions.findIndex(t => t.id === id);
  if (targetIndex === -1) return;

  // Ambil nilai terbaru dari form
  const titleInput = document.getElementById('transactionFormTitleInput').value.trim();
  const amountInput = Number(document.getElementById('transactionFormAmountInput').value);
  const dateInput = document.getElementById('transactionFormDateInput').value;
  const typeInput = document.getElementById('transactionFormTypeSelect').value;

  // Validasi seperti saat menambah data baru
  if (titleInput === '') {
    alert('Keterangan transaksi tidak boleh kosong!');
    return;
  }
  if (amountInput < 1) {
    alert('Nominal uang tidak boleh kurang dari 1 rupiah!');
    return;
  }

  // Timpa data lama dengan data baru
  transactions[targetIndex] = {
    ...transactions[targetIndex], // Pertahankan ID aslinya
    title: titleInput,
    amount: amountInput,
    date: dateInput,
    type: typeInput
  };

  // Matikan mode edit
  isEditMode = false;
  editTransactionId = null;

  // Kembalikan form ke mode awal (mode tambah data)
  document.querySelector('[data-testid="transactionFormSubmitButton"]').innerText = 'Simpan';
  document.getElementById('transactionForm').reset();

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// ========================================================
// 12. Fitur Pencarian / Filter (Kriteria 3 - Skilled & Advanced)
// ========================================================
document.addEventListener('DOMContentLoaded', function() {
  const searchForm = document.getElementById('searchTransactionForm');
  const searchInput = document.getElementById('searchTransactionFormTitleInput');

  // Mencegah reload halaman saat menekan tombol Enter di kolom pencarian
  searchForm.addEventListener('submit', function(event) {
    event.preventDefault();
  });

  // Fitur pencarian real-time saat pengguna mengetik
  searchInput.addEventListener('input', function(event) {
    const query = event.target.value.toLowerCase().trim();
    const incomeList = document.getElementById('incomeList');
    const expenseList = document.getElementById('expenseList');

    // Jika kolom pencarian dikosongkan, tampilkan ulang semua data (Kriteria 3 - Advanced)
    if (query === '') {
      document.dispatchEvent(new Event(RENDER_EVENT));
      return;
    }

    // Kosongkan list di layar untuk menampilkan hasil filter
    incomeList.innerHTML = '';
    expenseList.innerHTML = '';

    // Saring transaksi yang judulnya mengandung kata kunci
    const filteredTransactions = transactions.filter(t => t.title.toLowerCase().includes(query));

    // Render ulang hanya transaksi yang cocok
    for (const transaction of filteredTransactions) {
      const transactionElement = makeTransactionCard(transaction);
      if (transaction.type === 'income') {
        incomeList.append(transactionElement);
      } else {
        expenseList.append(transactionElement);
      }
    }
  });
});