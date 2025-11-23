// Main Application
class SnippetManager {
    constructor() {
        this.storage = new SnippetStorage();
        this.github = new GitHubGistManager(this.storage);
        this.currentSnippet = null;
        this.currentFilters = {
            language: '',
            tags: [],
            sortBy: 'recent'
        };
        this.searchQuery = '';

        this.init();
    }

    init() {
        this.bindElements();
        this.attachEventListeners();
        this.loadSnippets();
        this.updateTagFilters();
        this.updateStatistics();

        // Initialize syntax highlighting
        if (typeof hljs !== 'undefined') {
            hljs.configure({ ignoreUnescapedHTML: true });
        }
    }

    bindElements() {
        // Buttons
        this.newSnippetBtn = document.getElementById('newSnippetBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.importBtn = document.getElementById('importBtn');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.closeDetailBtn = document.getElementById('closeDetailBtn');
        this.editSnippetBtn = document.getElementById('editSnippetBtn');
        this.copySnippetBtn = document.getElementById('copySnippetBtn');
        this.deleteSnippetBtn = document.getElementById('deleteSnippetBtn');
        this.saveToGistBtn = document.getElementById('saveToGistBtn');
        this.closeGistModalBtn = document.getElementById('closeGistModalBtn');
        this.cancelGistBtn = document.getElementById('cancelGistBtn');

        // Inputs
        this.searchInput = document.getElementById('searchInput');
        this.languageFilter = document.getElementById('languageFilter');
        this.sortBy = document.getElementById('sortBy');
        this.importFileInput = document.getElementById('importFileInput');

        // Containers
        this.snippetList = document.getElementById('snippetList');
        this.snippetDetail = document.getElementById('snippetDetail');
        this.tagFilterList = document.getElementById('tagFilterList');

        // Modal
        this.snippetModal = document.getElementById('snippetModal');
        this.snippetForm = document.getElementById('snippetForm');
        this.modalTitle = document.getElementById('modalTitle');

        // Gist Modal
        this.gistModal = document.getElementById('gistModal');
        this.gistForm = document.getElementById('gistForm');

        // Stats
        this.totalSnippets = document.getElementById('totalSnippets');
        this.totalLanguages = document.getElementById('totalLanguages');
    }

    attachEventListeners() {
        // New snippet
        this.newSnippetBtn.addEventListener('click', () => this.openNewSnippetModal());

        // Export/Import
        this.exportBtn.addEventListener('click', () => this.exportSnippets());
        this.importBtn.addEventListener('click', () => this.importFileInput.click());
        this.importFileInput.addEventListener('change', (e) => this.importSnippets(e));

        // Modal controls
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.cancelBtn.addEventListener('click', () => this.closeModal());
        this.snippetForm.addEventListener('submit', (e) => this.saveSnippet(e));

        // Detail view
        this.closeDetailBtn.addEventListener('click', () => this.closeDetail());
        this.editSnippetBtn.addEventListener('click', () => this.editCurrentSnippet());
        this.copySnippetBtn.addEventListener('click', () => this.copyCurrentSnippet());
        this.deleteSnippetBtn.addEventListener('click', () => this.deleteCurrentSnippet());
        this.saveToGistBtn.addEventListener('click', () => this.openGistModal());

        // Gist modal
        this.closeGistModalBtn.addEventListener('click', () => this.closeGistModal());
        this.cancelGistBtn.addEventListener('click', () => this.closeGistModal());
        this.gistForm.addEventListener('submit', (e) => this.saveToGist(e));

        // Search and filters
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        this.languageFilter.addEventListener('change', (e) => this.handleLanguageFilter(e.target.value));
        this.sortBy.addEventListener('change', (e) => this.handleSort(e.target.value));

        // Close modal on backdrop click
        this.snippetModal.addEventListener('click', (e) => {
            if (e.target === this.snippetModal) this.closeModal();
        });
        this.gistModal.addEventListener('click', (e) => {
            if (e.target === this.gistModal) this.closeGistModal();
        });
    }

    // Load and display snippets
    loadSnippets() {
        const snippets = this.storage.searchSnippets(this.searchQuery, this.currentFilters);

        if (snippets.length === 0) {
            this.snippetList.innerHTML = `
                <div class="empty-state">
                    <svg width="64" height="64" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z"/>
                        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z"/>
                    </svg>
                    <h3>No snippets found</h3>
                    <p>${this.searchQuery || this.currentFilters.language || this.currentFilters.tags.length > 0
                        ? 'Try adjusting your filters'
                        : 'Click "New Snippet" to create your first code snippet'}</p>
                </div>
            `;
            return;
        }

        this.snippetList.innerHTML = snippets.map(snippet => this.createSnippetCard(snippet)).join('');

        // Attach click handlers
        document.querySelectorAll('.snippet-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.id;
                this.showSnippetDetail(id);
            });
        });
    }

    // Create snippet card HTML
    createSnippetCard(snippet) {
        const preview = snippet.code.split('\n')[0].substring(0, 80);
        const date = new Date(snippet.updatedAt).toLocaleDateString();

        return `
            <div class="snippet-card ${this.currentSnippet?.id === snippet.id ? 'active' : ''}" data-id="${snippet.id}">
                <div class="snippet-card-header">
                    <div>
                        <h3>${this.escapeHtml(snippet.name)}</h3>
                    </div>
                    <span class="language-badge">${snippet.language}</span>
                </div>
                <div class="snippet-preview">${this.escapeHtml(preview)}</div>
                ${snippet.tags && snippet.tags.length > 0 ? `
                    <div class="snippet-tags">
                        ${snippet.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="snippet-meta">
                    <span>${date}</span>
                    ${snippet.gistUrl ? '<span>📌 Gist</span>' : ''}
                </div>
            </div>
        `;
    }

    // Show snippet detail
    showSnippetDetail(id) {
        const snippet = this.storage.getSnippet(id);
        if (!snippet) return;

        this.currentSnippet = snippet;

        // Update active state in list
        document.querySelectorAll('.snippet-card').forEach(card => {
            card.classList.toggle('active', card.dataset.id === id);
        });

        // Populate detail view
        document.getElementById('detailTitle').textContent = snippet.name;
        document.getElementById('detailLanguage').textContent = snippet.language;
        document.getElementById('detailDate').textContent =
            `Updated ${new Date(snippet.updatedAt).toLocaleDateString()}`;

        // Tags
        const tagsContainer = document.getElementById('detailTags');
        if (snippet.tags && snippet.tags.length > 0) {
            tagsContainer.innerHTML = `
                <div class="snippet-tags">
                    ${snippet.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
            `;
        } else {
            tagsContainer.innerHTML = '';
        }

        // Description
        const descContainer = document.getElementById('detailDescription');
        descContainer.textContent = snippet.description || '';
        descContainer.style.display = snippet.description ? 'block' : 'none';

        // Code with syntax highlighting
        const codeElement = document.getElementById('detailCode');
        codeElement.textContent = snippet.code;
        codeElement.className = `language-${snippet.language}`;

        if (typeof hljs !== 'undefined') {
            hljs.highlightElement(codeElement);
        }

        // Update Gist button text
        this.saveToGistBtn.textContent = snippet.gistUrl ? 'Update Gist' : 'Save to Gist';

        // Show detail view
        this.snippetDetail.classList.remove('hidden');
    }

    // Close detail view
    closeDetail() {
        this.snippetDetail.classList.add('hidden');
        this.currentSnippet = null;

        // Remove active state
        document.querySelectorAll('.snippet-card').forEach(card => {
            card.classList.remove('active');
        });
    }

    // Open new snippet modal
    openNewSnippetModal() {
        this.modalTitle.textContent = 'New Snippet';
        this.snippetForm.reset();
        this.snippetForm.dataset.editId = '';
        this.snippetModal.classList.remove('hidden');
    }

    // Edit current snippet
    editCurrentSnippet() {
        if (!this.currentSnippet) return;

        this.modalTitle.textContent = 'Edit Snippet';
        document.getElementById('snippetName').value = this.currentSnippet.name;
        document.getElementById('snippetLanguage').value = this.currentSnippet.language;
        document.getElementById('snippetDescription').value = this.currentSnippet.description || '';
        document.getElementById('snippetTags').value = this.currentSnippet.tags?.join(', ') || '';
        document.getElementById('snippetCode').value = this.currentSnippet.code;

        this.snippetForm.dataset.editId = this.currentSnippet.id;
        this.snippetModal.classList.remove('hidden');
    }

    // Save snippet
    saveSnippet(e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('snippetName').value.trim(),
            language: document.getElementById('snippetLanguage').value,
            description: document.getElementById('snippetDescription').value.trim(),
            tags: document.getElementById('snippetTags').value
                .split(',')
                .map(t => t.trim())
                .filter(t => t),
            code: document.getElementById('snippetCode').value
        };

        const editId = this.snippetForm.dataset.editId;
        if (editId) {
            formData.id = editId;
        }

        const savedSnippet = this.storage.saveSnippet(formData);

        this.closeModal();
        this.loadSnippets();
        this.updateTagFilters();
        this.updateStatistics();

        if (savedSnippet.id === this.currentSnippet?.id || editId) {
            this.showSnippetDetail(savedSnippet.id);
        }
    }

    // Close modal
    closeModal() {
        this.snippetModal.classList.add('hidden');
        this.snippetForm.reset();
    }

    // Copy snippet to clipboard
    async copyCurrentSnippet() {
        if (!this.currentSnippet) return;

        try {
            await navigator.clipboard.writeText(this.currentSnippet.code);
            this.showToast('Code copied to clipboard!');
        } catch (error) {
            console.error('Failed to copy:', error);
            this.showToast('Failed to copy code', 'error');
        }
    }

    // Delete current snippet
    deleteCurrentSnippet() {
        if (!this.currentSnippet) return;

        if (confirm(`Are you sure you want to delete "${this.currentSnippet.name}"?`)) {
            this.storage.deleteSnippet(this.currentSnippet.id);
            this.closeDetail();
            this.loadSnippets();
            this.updateTagFilters();
            this.updateStatistics();
            this.showToast('Snippet deleted');
        }
    }

    // Export snippets
    exportSnippets() {
        this.storage.exportSnippets();
        this.showToast('Snippets exported successfully!');
    }

    // Import snippets
    async importSnippets(e) {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const count = await this.storage.importSnippets(file);
            this.loadSnippets();
            this.updateTagFilters();
            this.updateStatistics();
            this.showToast(`Imported ${count} snippet(s) successfully!`);
        } catch (error) {
            console.error('Import error:', error);
            this.showToast('Failed to import snippets: ' + error.message, 'error');
        }

        // Reset file input
        e.target.value = '';
    }

    // Search handler
    handleSearch(query) {
        this.searchQuery = query;
        this.loadSnippets();
    }

    // Language filter handler
    handleLanguageFilter(language) {
        this.currentFilters.language = language;
        this.loadSnippets();
    }

    // Sort handler
    handleSort(sortBy) {
        this.currentFilters.sortBy = sortBy;
        this.loadSnippets();
    }

    // Update tag filters
    updateTagFilters() {
        const tags = this.storage.getAllTags();

        if (tags.length === 0) {
            this.tagFilterList.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.875rem;">No tags yet</p>';
            return;
        }

        this.tagFilterList.innerHTML = tags.map(tag => `
            <span class="tag-filter ${this.currentFilters.tags.includes(tag) ? 'active' : ''}" data-tag="${this.escapeHtml(tag)}">
                ${this.escapeHtml(tag)}
            </span>
        `).join('');

        // Attach click handlers
        document.querySelectorAll('.tag-filter').forEach(tagEl => {
            tagEl.addEventListener('click', () => {
                const tag = tagEl.dataset.tag;
                const index = this.currentFilters.tags.indexOf(tag);

                if (index > -1) {
                    this.currentFilters.tags.splice(index, 1);
                } else {
                    this.currentFilters.tags.push(tag);
                }

                this.loadSnippets();
                this.updateTagFilters();
            });
        });
    }

    // Update statistics
    updateStatistics() {
        const stats = this.storage.getStatistics();
        this.totalSnippets.textContent = stats.totalSnippets;
        this.totalLanguages.textContent = stats.totalLanguages;
    }

    // GitHub Gist Modal
    openGistModal() {
        if (!this.currentSnippet) return;

        const savedToken = this.storage.getGistToken();
        if (savedToken) {
            document.getElementById('gistToken').value = savedToken;
        }

        document.getElementById('gistResult').classList.add('hidden');
        this.gistModal.classList.remove('hidden');
    }

    closeGistModal() {
        this.gistModal.classList.add('hidden');
        this.gistForm.reset();
    }

    async saveToGist(e) {
        e.preventDefault();

        if (!this.currentSnippet) return;

        const token = document.getElementById('gistToken').value.trim();
        const isPublic = document.getElementById('gistPublic').checked;
        const resultDiv = document.getElementById('gistResult');

        // Save token
        this.storage.saveGistToken(token);

        try {
            resultDiv.innerHTML = '<p>Creating Gist...</p>';
            resultDiv.classList.remove('hidden', 'success');

            let result;
            if (this.currentSnippet.gistId) {
                result = await this.github.updateGist(this.currentSnippet, token);
            } else {
                result = await this.github.createGist(this.currentSnippet, isPublic, token);
            }

            resultDiv.innerHTML = `
                <p style="color: var(--success-color);">✓ Gist ${this.currentSnippet.gistId ? 'updated' : 'created'} successfully!</p>
                <p><a href="${result.url}" target="_blank">${result.url}</a></p>
            `;
            resultDiv.classList.add('success');

            // Refresh snippet view
            setTimeout(() => {
                this.closeGistModal();
                this.showSnippetDetail(this.currentSnippet.id);
                this.loadSnippets();
            }, 2000);

        } catch (error) {
            console.error('Gist error:', error);
            resultDiv.innerHTML = `<p style="color: var(--danger-color);">Error: ${error.message}</p>`;
            resultDiv.classList.remove('hidden');
        }
    }

    // Show toast notification
    showToast(message, type = 'success') {
        // Simple alert for now - can be enhanced with a proper toast component
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: ${type === 'error' ? 'var(--danger-color)' : 'var(--success-color)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 6px var(--shadow);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Escape HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.snippetManager = new SnippetManager();
});
