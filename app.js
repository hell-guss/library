import express from 'express';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(fileUpload());
app.use('/public', express.static(path.join(__dirname, 'public')));

//уст паг
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

import routes from './routes.js';
app.use('/', routes);

export async function loadBooks() {
    try {
        const data = await readFile(path.join(__dirname, 'books.json'), 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error loading books:', err);
        return [];
    }
}

export async function saveBooks(books) {
    try {
        await writeFile(path.join(__dirname, 'books.json'), JSON.stringify(books, null, 2));
    } catch (err) {
        console.error('Error saving books:', err);
    }
}

app.listen(3000, () => {
    console.log('Server started at http://localhost:3000');
});