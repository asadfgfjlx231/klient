// js/views/AuthorsView.js

export class AuthorsView {
    constructor(service) {
        this.service = service;
    }

    // Segédfüggvények (beépítve)
    showLoading() {
        document.getElementById('content').innerHTML = `
            <div style="text-align:center; padding:50px;">
                <div style="display:inline-block; width:30px; height:30px; border:4px solid #ddd; border-top:4px solid #444; border-radius:50%; animation: spin 1s linear infinite;"></div>
                <p>Betöltés...</p>
            </div>`;
    }

    showError(message) {
        document.getElementById('content').innerHTML = `
            <div style="color:#d32f2f; text-align:center; padding:40px;">
                ⚠️ Hiba: ${message}
            </div>`;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.style.background = type === 'success' ? '#2e7d32' : '#d32f2f';
        toast.style.display = 'block';
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    extractList(data) {
        return Object.entries(data)
            .filter(([key]) => !isNaN(key))
            .map(([, val]) => val);
    }

    async render() {
        console.log("✅ AuthorsView.render() meghívva");
        this.showLoading();

        try {
            const data = await this.service.getAll();
            console.log("Adat érkezett:", data);

            const list = this.extractList(data);

            let html = `
                <div style="margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">
                    <h2>Szerzők</h2>
                    <button id="newAuthorBtn" style="padding:10px 16px; background:#444; color:white; border:none; border-radius:6px; cursor:pointer;">
                        + Új szerző
                    </button>
                </div>
                <table style="width:100%; border-collapse:collapse; background:white;">
                    <thead>
                        <tr style="background:#f0f0f0;">
                            <th style="padding:12px; border:1px solid #ddd;">ID</th>
                            <th style="padding:12px; border:1px solid #ddd;">Név</th>
                            <th style="padding:12px; border:1px solid #ddd;">Életrajz</th>
                            <th style="padding:12px; border:1px solid #ddd;">Műveletek</th>
                        </tr>
                    </thead>
                    <tbody>`;

            if (list.length === 0) {
                html += `<tr><td colspan="4" style="text-align:center; padding:30px; color:#666;">Még nincsenek szerzők</td></tr>`;
            } else {
                html += list.map(a => `
                    <tr>
                        <td style="padding:12px; border:1px solid #ddd;">${a.id}</td>
                        <td style="padding:12px; border:1px solid #ddd;">${a.name ?? '—'}</td>
                        <td style="padding:12px; border:1px solid #ddd; max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                            ${a.bio ?? '—'}
                        </td>
                        <td style="padding:12px; border:1px solid #ddd;">
                            <button class="edit-btn" data-id="${a.id}" style="margin-right:5px; padding:6px 10px;">✏️</button>
                            <button class="delete-btn" data-id="${a.id}" style="padding:6px 10px; background:#d32f2f; color:white; border:none; border-radius:4px;">🗑</button>
                        </td>
                    </tr>`).join('');
            }

            html += `</tbody></table>`;

            document.getElementById('content').innerHTML = html;

            // Gomb események
            document.getElementById('newAuthorBtn').addEventListener('click', () => this.showCreateModal());
            this.bindActions();

            console.log(`✅ ${list.length} szerző betöltve`);

        } catch (err) {
            console.error("Hiba:", err);
            this.showError(err.message || "Nem sikerült betölteni az adatokat");
        }
    }

    showCreateModal() {
        this.openSimpleModal('➕ Új szerző', async (data) => {
            await this.service.create(data);
            this.showToast('Szerző létrehozva!');
            this.render();
        });
    }

    // Egyszerű modal (saját implementáció)
    openSimpleModal(title, onSubmit) {
        const modal = document.getElementById('modal');

        modal.innerHTML = `
            <div style="background:white; padding:25px; border-radius:10px; width:380px; max-width:90%;">
                <h2>${title}</h2>
                <form id="simpleForm">
                    <div style="margin:15px 0;">
                        <label>Név *</label><br>
                        <input type="text" name="name" required style="width:100%; padding:8px; margin-top:5px;">
                    </div>
                    <div style="margin:15px 0;">
                        <label>Életrajz</label><br>
                        <textarea name="bio" rows="4" style="width:100%; padding:8px; margin-top:5px;"></textarea>
                    </div>
                    <div id="modalError" style="color:red; margin:10px 0;"></div>
                    <div style="text-align:right; margin-top:20px;">
                        <button type="button" id="cancelModal" style="padding:8px 16px; margin-right:8px;">Mégse</button>
                        <button type="submit" style="padding:8px 20px; background:#444; color:white; border:none;">Mentés</button>
                    </div>
                </form>
            </div>`;

        modal.style.display = 'flex';

        const form = modal.querySelector('#simpleForm');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form));
            try {
                await onSubmit(data);
                modal.style.display = 'none';
            } catch (err) {
                document.getElementById('modalError').textContent = err.message || 'Hiba történt';
            }
        });

        modal.querySelector('#cancelModal').addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    bindActions() {
        const content = document.getElementById('content');

        content.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!confirm('Biztosan törlöd ezt a szerzőt?')) return;
                try {
                    await this.service.delete(btn.dataset.id);
                    this.showToast('Szerző törölve!');
                    this.render();
                } catch (err) {
                    this.showToast(err.message || 'Törlés sikertelen', 'error');
                }
            });
        });

        content.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                try {
                    const existing = await this.service.getById(btn.dataset.id);
                    this.openSimpleModal('✏️ Szerző szerkesztése', async (data) => {
                        await this.service.update(btn.dataset.id, data);
                        this.showToast('Szerző frissítve!');
                        this.render();
                    });
                } catch (err) {
                    this.showToast(err.message, 'error');
                }
            });
        });
    }
}