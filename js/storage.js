// Storage Manager - Handles all localStorage operations
class SnippetStorage {
    constructor() {
        this.STORAGE_KEY = 'codeSnippets';
        this.GIST_TOKEN_KEY = 'githubGistToken';
    }

    // Get all snippets
    getSnippets() {
        try {
            const snippets = localStorage.getItem(this.STORAGE_KEY);
            return snippets ? JSON.parse(snippets) : [];
        } catch (error) {
            console.error('Error loading snippets:', error);
            return [];
        }
    }

    // Save snippet
    saveSnippet(snippet) {
        const snippets = this.getSnippets();

        if (snippet.id) {
            // Update existing snippet
            const index = snippets.findIndex(s => s.id === snippet.id);
            if (index !== -1) {
                snippets[index] = {
                    ...snippet,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Create new snippet
            snippet.id = this.generateId();
            snippet.createdAt = new Date().toISOString();
            snippet.updatedAt = new Date().toISOString();
            snippets.push(snippet);
        }

        this.saveAll(snippets);
        return snippet;
    }

    // Delete snippet
    deleteSnippet(id) {
        const snippets = this.getSnippets();
        const filtered = snippets.filter(s => s.id !== id);
        this.saveAll(filtered);
    }

    // Get snippet by ID
    getSnippet(id) {
        const snippets = this.getSnippets();
        return snippets.find(s => s.id === id);
    }

    // Save all snippets
    saveAll(snippets) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(snippets));
        } catch (error) {
            console.error('Error saving snippets:', error);
            alert('Failed to save snippets. Storage might be full.');
        }
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Export snippets to JSON
    exportSnippets() {
        const snippets = this.getSnippets();
        const dataStr = JSON.stringify(snippets, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `code-snippets-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
    }

    // Import snippets from JSON
    async importSnippets(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const importedSnippets = JSON.parse(e.target.result);

                    if (!Array.isArray(importedSnippets)) {
                        throw new Error('Invalid format: expected an array of snippets');
                    }

                    const currentSnippets = this.getSnippets();
                    const merged = [...currentSnippets];

                    importedSnippets.forEach(snippet => {
                        // Check if snippet with same ID exists
                        const existingIndex = merged.findIndex(s => s.id === snippet.id);

                        if (existingIndex !== -1) {
                            // Ask user what to do with duplicates
                            if (confirm(`Snippet "${snippet.name}" already exists. Overwrite?`)) {
                                merged[existingIndex] = snippet;
                            }
                        } else {
                            merged.push(snippet);
                        }
                    });

                    this.saveAll(merged);
                    resolve(importedSnippets.length);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    // GitHub Gist Token Management
    saveGistToken(token) {
        try {
            localStorage.setItem(this.GIST_TOKEN_KEY, token);
        } catch (error) {
            console.error('Error saving GitHub token:', error);
        }
    }

    getGistToken() {
        return localStorage.getItem(this.GIST_TOKEN_KEY);
    }

    // Get all unique tags
    getAllTags() {
        const snippets = this.getSnippets();
        const tagSet = new Set();

        snippets.forEach(snippet => {
            if (snippet.tags && Array.isArray(snippet.tags)) {
                snippet.tags.forEach(tag => tagSet.add(tag));
            }
        });

        return Array.from(tagSet).sort();
    }

    // Get statistics
    getStatistics() {
        const snippets = this.getSnippets();
        const languages = new Set(snippets.map(s => s.language));

        return {
            totalSnippets: snippets.length,
            totalLanguages: languages.size,
            languages: Array.from(languages)
        };
    }

    // Search and filter snippets
    searchSnippets(query, filters = {}) {
        let snippets = this.getSnippets();

        // Text search
        if (query) {
            const lowerQuery = query.toLowerCase();
            snippets = snippets.filter(snippet => {
                return (
                    snippet.name.toLowerCase().includes(lowerQuery) ||
                    snippet.description?.toLowerCase().includes(lowerQuery) ||
                    snippet.code.toLowerCase().includes(lowerQuery) ||
                    snippet.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
                );
            });
        }

        // Language filter
        if (filters.language) {
            snippets = snippets.filter(s => s.language === filters.language);
        }

        // Tag filter
        if (filters.tags && filters.tags.length > 0) {
            snippets = snippets.filter(snippet => {
                return filters.tags.every(tag =>
                    snippet.tags?.includes(tag)
                );
            });
        }

        // Sort
        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'recent':
                    snippets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
                    break;
                case 'oldest':
                    snippets.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                    break;
                case 'name':
                    snippets.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case 'language':
                    snippets.sort((a, b) => a.language.localeCompare(b.language));
                    break;
            }
        }

        return snippets;
    }
}
