// js/views/PublishersView.js
export class PublishersView {
    constructor(service) {
        this.service = service;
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
            const data = await this.service.getAll();
            const list = this.extractList(data);

            let html = `
                <div style="margin:20px 0; display:flex; justify-content:space-between; align-items:center;">
                    <h2>Kiadók</h2>
                    <button id="newBtn" style="padding:10px 16px; background:#444; color:white; border:none; border-radius:6px; cursor:pointer;">+ Új kiadó</button>
                </div>
                <table style="width:100%; border-collapse:collapse; background:white;">
                    <thead>
                        <tr style="background:#f4f4f4;">
                            <th style="padding:12px; border:1px solid #ddd;">ID</th>
                            <th style="padding:12px; border:1px solid #ddd;">Név</th>
                            <th style="padding:12px; border:1px solid #ddd;">Műveletek</th>
                        </tr>
                    </thead>
                    <tbody>`;

            html += list.map(p => `
                <tr>
                    <td style="padding:12px; border:1px solid #ddd;">${p.id}</td>
                    <td style="padding:12px; border:1px solid #ddd;">${p.name ?? '—'}</td>
                    <td style="padding:12px; border:1px solid #ddd;">
                        <button class="edit-btn" data-id="${p.id}" style="margin-right:5px;">✏️</button>
                        <button class="delete-btn" data-id="${p.id}" style="background:#d32f2f; color:white; border:none; padding:6px 10px; border-radius:4px;">🗑</button>
                    </td>
                </tr>`).join('') || `<tr><td colspan="3" style="text-align:center; padding:30px; color:#666;">Nincs kiadó</td></tr>`;

            html += `</tbody></table>`;

            document.getElementById('content').innerHTML = html;

            document.getElementById('newBtn').addEventListener('click', () => this.showCreateModal());
            this.bindActions();

        } catch (err) {
            this.showError(err.message || "Nem sikerült betölteni a kiadókat");
        }
    }

    showCreateModal() {
        this.openModal('Új kiadó', (data) => this.service.create(data), () => this.render());
    }

    openModal(title, onSubmit, onSuccess) {
        const modal = document.getElementById('modal');
        modal.innerHTML = `
            <div style="background:white; padding:25px; border-radius:10px; width:400px;">
                <h2>${title}</h2>
                <form id="modalForm">
                    <input type="text" name="name" placeholder="Kiadó neve" required style="width:100%; padding:10px; margin:15px 0;">
                    <div id="modalErr" style="color:red; margin:10px 0;"></div>
                    <div style="text-align:right;">
                        <button type="button" id="cancelBtn" style="padding:8px 16px; margin-right:8px;">Mégse</button>
                        <button type="submit" style="padding:8px 20px; background:#444; color:white; border:none;">Mentés</button>
                    </div>
                </form>
            </div>`;
        modal.style.display = "flex";

        document.getElementById('modalForm').addEventListener('submit', async (e) => {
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

    bindActions() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!confirm('Biztosan törlöd ezt a kiadót?')) return;
                try {
                    await this.service.delete(btn.dataset.id);
                    this.showToast('Kiadó törölve!');
                    this.render();
                } catch (err) {
                    this.showToast(err.message || 'Törlés sikertelen', 'error');
                }
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                try {
                    const existing = await this.service.getById(btn.dataset.id);
                    this.openModal('Kiadó szerkesztése', (data) => this.service.update(btn.dataset.id, data), () => this.render());
                } catch (err) {
                    this.showToast(err.message, 'error');
                }
            });
        });
    }
}