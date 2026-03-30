// js/main.js

import { ApiClient } from './api-client.js';
import { AuthorService } from './authors.js';
import { BookService } from './books.js';
import { CategoryService } from './categories.js';
import { PublisherService } from './publishers.js';

import { AuthorsView } from './views/AuthorsView.js';
import { BooksView } from './views/BooksView.js';
import { CategoriesView } from './views/CategoriesView.js';
import { PublishersView } from './views/PublishersView.js';

// ApiClient és szolgáltatások inicializálása
const client = new ApiClient('http://localhost:6363');

const authorService    = new AuthorService(client);
const bookService      = new BookService(client);
const categoryService  = new CategoryService(client);
const publisherService = new PublisherService(client);

// View-k inicializálása
const authorsView    = new AuthorsView(authorService);
const booksView      = new BooksView(bookService, authorService, categoryService, publisherService);
const categoriesView = new CategoriesView(categoryService);
const publishersView = new PublishersView(publisherService);

// Aktív gomb kezelése
function setActiveNav(activeId) {
    document.querySelectorAll('#appSection button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(activeId)?.classList.add('active');
}

// Navigáció beállítása
function initNavigation() {
    document.getElementById('listAuthors').addEventListener('click', () => {
        setActiveNav('listAuthors');
        authorsView.render();
    });

    document.getElementById('listBooks').addEventListener('click', () => {
        setActiveNav('listBooks');
        booksView.render();
    });

    document.getElementById('listCategories').addEventListener('click', () => {
        setActiveNav('listCategories');
        categoriesView.render();
    });

    document.getElementById('listPublishers').addEventListener('click', () => {
        setActiveNav('listPublishers');
        publishersView.render();
    });
}

// Alkalmazás indítása
initNavigation();

console.log("✅ KönyvAPI kliens sikeresen betöltve!");