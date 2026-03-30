// js/views/BooksView.js
export class BooksView {
    constructor(bookService, authorService, categoryService, publisherService) {
        this.bookService = bookService;
        this.authorService = authorService;
        this.categoryService = categoryService;
        this.publisherService = publisherService;
    }

    showLoading() {
        document.getElementById('content').innerHTML = `<div style="text-align:center;padding:60px;">Betöltés...</div>`;
    }

    showError(msg) {
        document.getElementById('content').innerHTML = `<div style="color:red;text-align:center;padding:40px;">⚠️ ${msg}</div>`;
    }

    showToast(msg, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.style.background = type === 'success' ? '#2e7d32' : '#d32f2f';
        toast.style.display = 'block';
        setTimeout(() => toast.style.display = 'none', 3000);
    }

    extractList(data) {
        return Object.entries(data).filter(([k]) => !isNaN(k)).map(([,v]) => v);
    }

    async render() {
        this.showLoading();
        try {
            const [booksData, authorsData, catsData, pubsData] = await Promise.all([
                this.bookService.getAll(),
                this.authorService.getAll(),
                this.categoryService.getAll(),
                this.publisherService.getAll()
            ]);

            const books = this.extractList(booksData);
            const authors = this.extractList(authorsData);
            const categories = this.extractList(catsData);
            const publishers = this.extractList(pubsData);

            const authorMap = Object.fromEntries(authors.map(a => [a.id, a.name || '—']));
            const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name || '—']));
            const publisherMap = Object.fromEntries(publishers.map(p => [p.id, p.name || '—']));

            let html = `
                <div style="margin:20px 0; display:flex; justify-content:space-between; align-items:center;">
                    <h2>Könyvek</h2>
                    <button id="newBtn" style="padding:10px 16px; background:#444; color:white; border:none; border-radius:6px; cursor:pointer;">+ Új könyv</button>
                </div>
                <table style="width:100%; border-collapse:collapse; background:white;">
                    <thead>
                        <tr style="background:#f4f4f4;">
                            <th style="padding:10px; border:1px solid #ddd;">ID</th>
                            <th style="padding:10px; border:1px solid #ddd;">Cím</th>
                            <th style="padding:10px; border:1px solid #ddd;">ISBN</th>
                            <th style="padding:10px; border:1px solid #ddd;">Ár</th>
                            <th style="padding:10px; border:1px solid #ddd;">Szerző</th>
                            <th style="padding:10px; border:1px solid #ddd;">Kiadó</th>
                            <th style="padding:10px; border:1px solid #ddd;">Kategória</th>
                            <th style="padding:10px; border:1px solid #ddd;">Értékelés</th>
                            <th style="padding:10px; border:1px solid #ddd;">Műveletek</th>
                        </tr>
                    </thead>
                    <tbody>`;

            html += books.map(b => `
                <tr>
                    <td style="padding:10px; border:1px solid #ddd;">${b.id}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${b.name ?? '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${b.isbn ?? '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${b.price ?? '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${authorMap[b.author_id] || '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${publisherMap[b.publisher_id] || '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${categoryMap[b.category_id] || '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">${b.ratings ?? '—'}</td>
                    <td style="padding:10px; border:1px solid #ddd;">
                        <button class="edit-btn" data-id="${b.id}" style="margin-right:5px;">✏️</button>
                        <button class="delete-btn" data-id="${b.id}" style="background:#d32f2f;color:white;border:none;padding:6px 10px;border-radius:4px;">🗑</button>
                    </td>
                </tr>`).join('') || `<tr><td colspan="9" style="text-align:center;padding:30px;color:#666;">Nincs könyv</td></tr>`;

            html += `</tbody></table>`;

            document.getElementById('content').innerHTML = html;

            document.getElementById('newBtn').addEventListener('click', () => this.showCreateModal(authors, categories, publishers));
            this.bindActions(authors, categories, publishers);

        } catch (err) {
            this.showError(err.message || "Nem sikerült betölteni a könyveket");
        }
    }

    showCreateModal(authors, categories, publishers) {
        this.openBookModal('Új könyv', {}, authors, categories, publishers, (data) => this.bookService.create(data), () => this.render());
    }

    openBookModal(title, existing = {}, authors = [], categories = [], publishers = [], onSubmit, onSuccess) {
        const modal = document.getElementById('modal');

        const authorOptions = authors.map(a => `<option value="${a.id}" ${existing.author_id == a.id ? 'selected' : ''}>${a.name}</option>`).join('');
        const catOptions = categories.map(c => `<option value="${c.id}" ${existing.category_id == c.id ? 'selected' : ''}>${c.name}</option>`).join('');
        const pubOptions = publishers.map(p => `<option value="${p.id}" ${existing.publisher_id == p.id ? 'selected' : ''}>${p.name}</option>`).join('');

        modal.innerHTML = `
            <div style="background:white; padding:25px; border-radius:10px; width:500px; max-width:95%; max-height:90vh; overflow-y:auto;">
                <h2>${title}</h2>
                <form id="bookForm">
                    <input type="text" name="name" value="${existing.name || ''}" placeholder="Könyv címe" required style="width:100%;padding:10px;margin:8px 0;">
                    <input type="text" name="isbn" value="${existing.isbn || ''}" placeholder="ISBN" style="width:100%;padding:10px;margin:8px 0;">
                    <input type="number" name="price" value="${existing.price || ''}" placeholder="Ár" step="0.01" style="width:100%;padding:10px;margin:8px 0;">
                    <textarea name="description" placeholder="Leírás" rows="3" style="width:100%;padding:10px;margin:8px 0;">${existing.description || ''}</textarea>
                    
                    <select name="author_id" style="width:100%;padding:10px;margin:8px 0;">
                        <option value="">-- Szerző --</option>${authorOptions}
                    </select>
                    <select name="publisher_id" style="width:100%;padding:10px;margin:8px 0;">
                        <option value="">-- Kiadó --</option>${pubOptions}
                    </select>
                    <select name="category_id" style="width:100%;padding:10px;margin:8px 0;">
                        <option value="">-- Kategória --</option>${catOptions}
                    </select>
                    
                    <input type="number" name="ratings" value="${existing.ratings || ''}" placeholder="Értékelés (0-10)" min="0" max="10" step="0.1" style="width:100%;padding:10px;margin:8px 0;">
                    
                    <div id="modalErr" style="color:red; margin:10px 0;"></div>
                    <div style="text-align:right; margin-top:15px;">
                        <button type="button" id="cancelBtn" style="padding:8px 16px; margin-right:8px;">Mégse</button>
                        <button type="submit" style="padding:8px 20px; background:#444; color:white; border:none;">Mentés</button>
                    </div>
                </form>
            </div>`;

        modal.style.display = "flex";

        document.getElementById('bookForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            try {
                await onSubmit(data);
                modal.style.display = "none";
                if (onSuccess) onSuccess();
            } catch (err) {
                document.getElementById('modalErr').textContent = err.message || 'Hiba történt';
            }
        });

        document.getElementById('cancelBtn').addEventListener('click', () => modal.style.display = "none");
    }

    bindActions(authors, categories, publishers) {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!confirm('Biztosan törlöd ezt a könyvet?')) return;
                try {
                    await this.bookService.delete(btn.dataset.id);
                    this.showToast('Könyv törölve!');
                    this.render();
                } catch (err) {
                    this.showToast(err.message || 'Törlés sikertelen', 'error');
                }
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                try {
                    const existing = await this.bookService.getById(btn.dataset.id);
                    this.openBookModal('Könyv szerkesztése', existing, authors, categories, publishers, 
                        (data) => this.bookService.update(btn.dataset.id, data), 
                        () => this.render());
                } catch (err) {
                    this.showToast(err.message, 'error');
                }
            });
        });
    }
}