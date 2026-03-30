// js/views/CategoriesView.js
export class CategoriesView {
    constructor(service) {
        this.service = service;
    }

    showLoading() { document.getElementById('content').innerHTML = `<div style="text-align:center;padding:60px;">Betöltés...</div>`; }
    showError(msg) { document.getElementById('content').innerHTML = `<div style="color:red;text-align:center;padding:40px;">⚠️ ${msg}</div>`; }
    showToast(msg, type = 'success') {
        const t = document.getElementById('toast');
        t.textContent = msg; t.style.background = type === 'success' ? '#2e7d32' : '#d32f2f'; t.style.display = 'block';
        setTimeout(() => t.style.display = 'none', 3000);
    }
    extractList(data) { return Object.entries(data).filter(([k]) => !isNaN(k)).map(([,v]) => v); }

    async render() {
        this.showLoading();
        try {
            const list = this.extractList(await this.service.getAll());

            let html = `
                <div style="margin:20px 0;display:flex;justify-content:space-between;align-items:center;">
                    <h2>Kategóriák</h2>
                    <button id="newBtn" style="padding:10px 16px;background:#444;color:white;border:none;border-radius:6px;cursor:pointer;">+ Új kategória</button>
                </div>
                <table style="width:100%;border-collapse:collapse;background:white;">
                    <thead><tr style="background:#f4f4f4;"><th style="padding:12px;border:1px solid #ddd;">ID</th><th style="padding:12px;border:1px solid #ddd;">Név</th><th style="padding:12px;border:1px solid #ddd;">Műveletek</th></tr></thead>
                    <tbody>`;

            html += list.map(c => `
                <tr>
                    <td style="padding:12px;border:1px solid #ddd;">${c.id}</td>
                    <td style="padding:12px;border:1px solid #ddd;">${c.name ?? '—'}</td>
                    <td style="padding:12px;border:1px solid #ddd;">
                        <button class="edit-btn" data-id="${c.id}">✏️</button>
                        <button class="delete-btn" data-id="${c.id}" style="background:#d32f2f;color:white;border:none;padding:6px 10px;border-radius:4px;">🗑</button>
                    </td>
                </tr>`).join('') || `<tr><td colspan="3" style="text-align:center;padding:30px;">Nincs kategória</td></tr>`;

            html += `</tbody></table>`;
            document.getElementById('content').innerHTML = html;

            document.getElementById('newBtn').addEventListener('click', () => this.showCreateModal());
            this.bindActions();
        } catch (err) {
            this.showError(err.message || "Hiba történt");
        }
    }

    showCreateModal() {
        this.openModal('Új kategória', (data) => this.service.create(data), () => this.render());
    }

    openModal(title, onSubmit, onSuccess) {
        const modal = document.getElementById('modal');
        modal.innerHTML = `
            <div style="background:white;padding:25px;border-radius:10px;width:380px;">
                <h2>${title}</h2>
                <form id="modalForm">
                    <input type="text" name="name" placeholder="Kategória neve" required style="width:100%;padding:10px;margin:15px 0;">
                    <div id="modalErr" style="color:red;"></div>
                    <div style="text-align:right;">
                        <button type="button" id="cancelBtn" style="padding:8px 16px;margin-right:8px;">Mégse</button>
                        <button type="submit" style="padding:8px 20px;background:#444;color:white;border:none;">Mentés</button>
                    </div>
                </form>
            </div>`;
        modal.style.display = "flex";

        document.getElementById('modalForm').onsubmit = async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            try {
                await onSubmit(data);
                modal.style.display = "none";
                if (onSuccess) onSuccess();
            } catch (err) {
                document.getElementById('modalErr').textContent = err.message;
            }
        };
        document.getElementById('cancelBtn').onclick = () => modal.style.display = "none";
    }

    bindActions() {
        document.querySelectorAll('.delete-btn').forEach(b => b.addEventListener('click', async () => {
            if (!confirm('Törlés?')) return;
            await this.service.delete(b.dataset.id);
            this.showToast('Törölve');
            this.render();
        }));
        document.querySelectorAll('.edit-btn').forEach(b => b.addEventListener('click', async () => {
            const data = await this.service.getById(b.dataset.id);
            this.openModal('Kategória szerkesztése', (newData) => this.service.update(b.dataset.id, newData), () => this.render());
        }));
    }
}