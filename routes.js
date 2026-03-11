import { Router } from 'express';
import { loadBooks, saveBooks } from './app.js';

const router = Router();

//все или отфильтрованные
router.get('/books', async (req, res) => {
    const books = await loadBooks();
    let filteredBooks = books;

    if (req.query.available) {
        filteredBooks = filteredBooks.filter(book => req.query.available === 'true' ? !book.issuedTo : book.issuedTo);
    }
    
    if (req.query.overdue) {
        const today = new Date();
        filteredBooks = filteredBooks.filter(book => {
            if (!book.issuedTo || !book.returnDate) return false;
            return new Date(book.returnDate) < today;
        });
    }
    
    if (req.query.returnBy) {
        const filterDate = new Date(req.query.returnBy);
        filteredBooks = filteredBooks.filter(book => {
            if (!book.issuedTo || !book.returnDate) return false;
            return new Date(book.returnDate) <= filterDate;
        });
    }
    res.json(filteredBooks);
});

//одну
router.get('/books/:id', async (req, res) => {
    const books = await loadBooks();
    const book = books.find(b => b.id === parseInt(req.params.id));
    if (book) {
        res.render('book', { book });
    } else {
        res.status(404).send('Book not found');
    }
});

router.post('/books', async (req, res) => {
    const books = await loadBooks();
    const publicationYear = req.body.publicationDate;
    const currentYear = new Date().getFullYear();
    
    //проверка валидности года
    if (!publicationYear || !/^\d{4}$/.test(publicationYear) || publicationYear < 1500 || publicationYear > currentYear) {
        return res.status(400).json({ message: 'Invalid publication year' });
    }
    
    const newBook = {
        id: books.length ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title: req.body.title,
        author: req.body.author,
        publicationDate: publicationYear,
        issuedTo: null,
        returnDate: null
    };
    
    if (!newBook.title || !newBook.author) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    
    books.push(newBook);
    await saveBooks(books);
    res.json(newBook);
});

//обновить книгу
router.put('/books/:id', async (req, res) => {
    const books = await loadBooks();
    const bookIndex = books.findIndex(b => b.id === parseInt(req.params.id));
    const currentYear = new Date().getFullYear();
    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Book not found' });
    }
    
    const publicationYear = req.body.publicationDate || books[bookIndex].publicationDate;
    if (!/^\d{4}$/.test(publicationYear) || publicationYear < 1500 || publicationYear > currentYear) {
        return res.status(400).json({ message: 'Invalid publication year' });
    }
    
    const updatedBook = {
        ...books[bookIndex],
        title: req.body.title || books[bookIndex].title,
        author: req.body.author || books[bookIndex].author,
        publicationDate: publicationYear
    };
    
    books[bookIndex] = updatedBook;
    await saveBooks(books);
    res.json(updatedBook);
});

router.post('/books/:id/issue', async (req, res) => {
    const books = await loadBooks();
    const bookIndex = books.findIndex(b => b.id === parseInt(req.params.id));
    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Book not found' });
    }
    
    books[bookIndex].issuedTo = req.body.issuedTo;
    books[bookIndex].returnDate = req.body.returnDate;
    await saveBooks(books);
    res.json(books[bookIndex]);
});

router.post('/books/:id/return', async (req, res) => {
    const books = await loadBooks();
    const bookIndex = books.findIndex(b => b.id === parseInt(req.params.id));
    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Book not found' });
    }
    
    books[bookIndex].issuedTo = null;
    books[bookIndex].returnDate = null;
    await saveBooks(books);
    res.json(books[bookIndex]);
});

router.delete('/books/:id', async (req, res) => {
    const books = await loadBooks();
    const bookIndex = books.findIndex(b => b.id === parseInt(req.params.id));
    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Book not found' });
    }
    
    const deletedBook = books.splice(bookIndex, 1);
    await saveBooks(books);
    res.json(deletedBook);
});

//отобразить главную страницу
router.get('/', async (req, res) => {
    const books = await loadBooks();
    res.render('index', { books });
});

// обработка ошибки 404(несущ марш)
router.get('*', (req, res) => {
    res.status(404).send('Page not found');
});

export default router;