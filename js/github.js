// GitHub Gist Integration
class GitHubGistManager {
    constructor(storage) {
        this.storage = storage;
        this.apiUrl = 'https://api.github.com/gists';
    }

    // Create a new Gist
    async createGist(snippet, isPublic = false, token = null) {
        const gistToken = token || this.storage.getGistToken();

        if (!gistToken) {
            throw new Error('GitHub token is required');
        }

        // Determine file extension based on language
        const extension = this.getFileExtension(snippet.language);
        const filename = `${snippet.name.replace(/\s+/g, '-')}.${extension}`;

        const gistData = {
            description: snippet.description || snippet.name,
            public: isPublic,
            files: {
                [filename]: {
                    content: snippet.code
                }
            }
        };

        // Add metadata as a separate file
        const metadata = {
            name: snippet.name,
            language: snippet.language,
            tags: snippet.tags || [],
            createdAt: snippet.createdAt,
            updatedAt: snippet.updatedAt
        };

        gistData.files['snippet-metadata.json'] = {
            content: JSON.stringify(metadata, null, 2)
        };

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `token ${gistToken}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gistData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create Gist');
            }

            const gist = await response.json();

            // Save Gist URL to snippet
            snippet.gistUrl = gist.html_url;
            snippet.gistId = gist.id;
            this.storage.saveSnippet(snippet);

            return {
                success: true,
                url: gist.html_url,
                id: gist.id
            };
        } catch (error) {
            console.error('Error creating Gist:', error);
            throw error;
        }
    }

    // Update existing Gist
    async updateGist(snippet, token = null) {
        const gistToken = token || this.storage.getGistToken();

        if (!gistToken) {
            throw new Error('GitHub token is required');
        }

        if (!snippet.gistId) {
            throw new Error('Snippet does not have an associated Gist');
        }

        const extension = this.getFileExtension(snippet.language);
        const filename = `${snippet.name.replace(/\s+/g, '-')}.${extension}`;

        const gistData = {
            description: snippet.description || snippet.name,
            files: {
                [filename]: {
                    content: snippet.code
                }
            }
        };

        try {
            const response = await fetch(`${this.apiUrl}/${snippet.gistId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `token ${gistToken}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gistData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to update Gist');
            }

            const gist = await response.json();

            return {
                success: true,
                url: gist.html_url,
                id: gist.id
            };
        } catch (error) {
            console.error('Error updating Gist:', error);
            throw error;
        }
    }

    // Import from Gist
    async importFromGist(gistId, token = null) {
        const gistToken = token || this.storage.getGistToken();

        try {
            const headers = {
                'Accept': 'application/vnd.github.v3+json'
            };

            if (gistToken) {
                headers['Authorization'] = `token ${gistToken}`;
            }

            const response = await fetch(`${this.apiUrl}/${gistId}`, {
                method: 'GET',
                headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch Gist');
            }

            const gist = await response.json();

            // Extract code files (ignore metadata)
            const codeFiles = Object.entries(gist.files).filter(
                ([name]) => name !== 'snippet-metadata.json'
            );

            if (codeFiles.length === 0) {
                throw new Error('No code files found in Gist');
            }

            // Try to get metadata
            let metadata = {};
            if (gist.files['snippet-metadata.json']) {
                try {
                    metadata = JSON.parse(gist.files['snippet-metadata.json'].content);
                } catch (e) {
                    console.warn('Could not parse metadata');
                }
            }

            // Create snippet from first code file
            const [filename, fileData] = codeFiles[0];
            const language = this.detectLanguage(fileData.language || filename);

            const snippet = {
                name: metadata.name || filename,
                language: metadata.language || language,
                code: fileData.content,
                description: gist.description,
                tags: metadata.tags || [],
                gistUrl: gist.html_url,
                gistId: gist.id
            };

            return this.storage.saveSnippet(snippet);
        } catch (error) {
            console.error('Error importing from Gist:', error);
            throw error;
        }
    }

    // Get file extension based on language
    getFileExtension(language) {
        const extensions = {
            javascript: 'js',
            typescript: 'ts',
            python: 'py',
            java: 'java',
            csharp: 'cs',
            cpp: 'cpp',
            go: 'go',
            rust: 'rs',
            php: 'php',
            ruby: 'rb',
            swift: 'swift',
            kotlin: 'kt',
            html: 'html',
            css: 'css',
            sql: 'sql',
            bash: 'sh',
            other: 'txt'
        };

        return extensions[language] || 'txt';
    }

    // Detect language from GitHub language or filename
    detectLanguage(githubLang) {
        const langMap = {
            'JavaScript': 'javascript',
            'TypeScript': 'typescript',
            'Python': 'python',
            'Java': 'java',
            'C#': 'csharp',
            'C++': 'cpp',
            'Go': 'go',
            'Rust': 'rust',
            'PHP': 'php',
            'Ruby': 'ruby',
            'Swift': 'swift',
            'Kotlin': 'kotlin',
            'HTML': 'html',
            'CSS': 'css',
            'SQL': 'sql',
            'Shell': 'bash'
        };

        return langMap[githubLang] || 'other';
    }

    // Validate token
    async validateToken(token) {
        try {
            const response = await fetch('https://api.github.com/user', {
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            });

            return response.ok;
        } catch (error) {
            return false;
        }
    }
}
