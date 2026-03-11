async function fetchBooks() {
    const availableFilter = document.getElementById('availableFilter').checked;
    const overdueFilter = document.getElementById('overdueFilter').checked;
    const returnDateFilter = document.getElementById('returnDateFilter').value;
    const query = new URLSearchParams();
    if (availableFilter) query.append('available', 'true');
    if (overdueFilter) query.append('overdue', 'true');
    if (returnDateFilter) query.append('returnBy', returnDateFilter);
    
    const response = await fetch(`/books?${query.toString()}`);
    const books = await response.json();
    
    const bookList = document.getElementById('bookList');
    bookList.innerHTML = '';
    books.forEach(book => {
        const li = document.createElement('div');
        li.className = 'library__card';
        if (book.returnDate && new Date(book.returnDate) < new Date()) {
            li.classList.add('library__card--overdue');
        }
        li.innerHTML = `
            <div>
                <strong>${book.title}</strong><br>
                by ${book.author}<br>
                Year: ${book.publicationDate}<br>
                ${book.issuedTo ? `Issued to: ${book.issuedTo}<br>Return by: ${book.returnDate}` : 'Available'}
            </div>
            <div class="library__card-actions">
                <a href="/books/${book.id}" class="w3-button w3-blue"><i class="fas fa-eye"></i> View</a>
                <button class="w3-button w3-red library__button" data-id="${book.id}" onclick="deleteBook(this)"><i class="fas fa-trash"></i> Delete</button>
            </div>
        `;
        bookList.appendChild(li);
    });
}

async function deleteBook(button) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    const id = button.getAttribute('data-id');
    await fetch(`/books/${id}`, { method: 'DELETE' });
    fetchBooks();
}

document.getElementById('filterForm')?.addEventListener('change', fetchBooks);

document.getElementById('newBookForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentYear = new Date().getFullYear();
    const book = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        publicationDate: document.getElementById('publicationDate').value
    };
    if (!/^\d{4}$/.test(book.publicationDate) || book.publicationDate < 1500 || book.publicationDate > currentYear) {
        alert(`Please enter a valid publication year (1500–).${currentYear}`);
        return;
    }
    await fetch('/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
    });
    document.getElementById('newBookForm').reset();
    fetchBooks();
});

document.getElementById('editBookForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const book = Object.fromEntries(formData);
    const currentYear = new Date().getFullYear();
    if (!/^\d{4}$/.test(book.publicationDate) || book.publicationDate < 1500 || book.publicationDate > currentYear) {
        alert(`lease enter a valid publication year (1500–${currentYear}).`);
        return;
    }
    await fetch(`/books/${book.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
    });
    window.location.reload();
});

document.getElementById('openIssueModal')?.addEventListener('click', (e) => {
    document.getElementById('issueModal').showModal();
});

document.getElementById('methodForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('openIssueModal').getAttribute('data-id');
    const data = {
        issuedTo: document.getElementById('issuedTo').value,
        returnDate: document.getElementById('returnDate').value
    };
    await fetch(`/books/${id}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    document.getElementById('issueModal').close();
    window.location.reload();
});

document.getElementById('returnBook')?.addEventListener('click', async (e) => {
    const id = e.target.getAttribute('data-id');
    await fetch(`/books/${id}/return`, { method: 'POST' });
    window.location.reload();
});