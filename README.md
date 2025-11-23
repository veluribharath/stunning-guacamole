# Code Snippet Manager

A powerful, browser-based code snippet manager with syntax highlighting, search, and GitHub Gist integration. Perfect for developers who want to organize and share code snippets across their team.

## Features

### Core Features
- **Save & Organize Snippets**: Store unlimited code snippets with names, descriptions, and tags
- **Multi-Language Support**: Support for 17+ programming languages including JavaScript, Python, Java, C++, Go, Rust, and more
- **Syntax Highlighting**: Beautiful syntax highlighting powered by Highlight.js
- **Smart Search**: Search snippets by name, description, code content, or tags
- **Advanced Filtering**: Filter by language and tags
- **Flexible Sorting**: Sort snippets by date (newest/oldest), name, or language

### Sharing & Collaboration
- **Export/Import**: Share snippets with your team via JSON export/import
- **GitHub Gist Integration**: Save snippets as GitHub Gists for version control
- **Team Sharing**: Import snippets from team members or public Gists

### Storage & Persistence
- **Local Storage**: All data stored locally in your browser
- **No Backend Required**: Completely client-side application
- **Privacy First**: Your code never leaves your browser (except when explicitly saving to GitHub)

## Demo

🚀 **[Live Demo](https://yourusername.github.io/code-snippet-manager/)**

## Screenshots

### Main Interface
The application features a clean, three-panel interface:
- **Left Panel**: Search, filters, and statistics
- **Middle Panel**: List of all your snippets
- **Right Panel**: Detailed view with syntax highlighting

### Dark Theme
Beautiful dark theme optimized for developers, easy on the eyes during long coding sessions.

## Getting Started

### Quick Start (GitHub Pages)

1. **Fork this repository**
2. **Enable GitHub Pages**:
   - Go to repository Settings
   - Navigate to Pages section
   - Select `main` branch as source
   - Save and wait for deployment

3. **Access your app**: Visit `https://yourusername.github.io/repository-name/`

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/code-snippet-manager.git

# Navigate to the directory
cd code-snippet-manager

# Open in browser (any static file server works)
# Option 1: Using Python
python -m http.server 8000

# Option 2: Using Node.js
npx serve

# Option 3: Using VS Code Live Server extension
# Just right-click index.html and select "Open with Live Server"
```

Then open `http://localhost:8000` in your browser.

## Usage Guide

### Creating Snippets

1. Click the **"New Snippet"** button in the header
2. Fill in the form:
   - **Name**: A descriptive name for your snippet
   - **Language**: Select the programming language
   - **Description**: Optional description of what the snippet does
   - **Tags**: Comma-separated tags for organization (e.g., `array, sort, algorithm`)
   - **Code**: Paste your code
3. Click **"Save Snippet"**

### Searching & Filtering

- **Search Bar**: Type to search across snippet names, descriptions, code, and tags
- **Language Filter**: Filter snippets by programming language
- **Tag Filter**: Click tags to filter (click again to remove filter)
- **Sort Options**: Choose how to sort your snippets

### Managing Snippets

- **View**: Click any snippet card to view details with syntax highlighting
- **Edit**: Click "Edit" button in detail view
- **Copy**: Click "Copy" to copy code to clipboard
- **Delete**: Click "Delete" to remove snippet (confirmation required)

### Export & Import

#### Exporting Snippets
1. Click **"Export"** button in header
2. A JSON file will be downloaded with all your snippets
3. Share this file with your team

#### Importing Snippets
1. Click **"Import"** button in header
2. Select a JSON file exported from this app
3. If duplicates exist, you'll be prompted to overwrite or skip

### GitHub Gist Integration

#### Setup
1. Create a GitHub Personal Access Token:
   - Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Click "Generate new token (classic)"
   - Give it a name (e.g., "Code Snippet Manager")
   - Check the `gist` scope
   - Generate and copy the token

#### Saving to Gist
1. Open any snippet
2. Click **"Save to Gist"**
3. Paste your GitHub token (stored locally for future use)
4. Choose public or private
5. Click **"Create Gist"**

Your snippet will be saved as a Gist and you'll get a URL to share!

#### Updating Gists
- If a snippet is already saved as a Gist, the button changes to "Update Gist"
- Click to sync any changes back to GitHub

## File Structure

```
code-snippet-manager/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles
├── js/
│   ├── app.js          # Main application logic
│   ├── storage.js      # LocalStorage management
│   └── github.js       # GitHub Gist integration
└── README.md           # This file
```

## Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **Vanilla JavaScript**: No frameworks, pure ES6+
- **Highlight.js**: Syntax highlighting (v11.9.0)
- **LocalStorage API**: Client-side persistence
- **GitHub API**: Gist integration

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Any modern browser with ES6+ support

## Data Storage

All data is stored in your browser's LocalStorage:
- **Snippets**: `codeSnippets`
- **GitHub Token**: `githubGistToken`

### Clearing Data
To reset the application:
1. Open browser DevTools (F12)
2. Go to Application/Storage tab
3. Expand Local Storage
4. Delete the keys or clear all

## Security & Privacy

- All snippet data is stored **locally** in your browser
- GitHub token is stored locally and **only** sent to GitHub API
- No analytics or tracking
- No backend server
- Your code is **never** sent to any third-party service

## Customization

### Adding More Languages

Edit `index.html` and add to the language dropdowns:

```html
<option value="your-language">Your Language</option>
```

Also update the language maps in `js/github.js` if needed.

### Changing Theme

Edit CSS variables in `css/styles.css`:

```css
:root {
    --primary-color: #your-color;
    --background: #your-bg;
    /* ... more variables */
}
```

### Changing Syntax Theme

Replace the Highlight.js theme in `index.html`:

```html
<!-- Current theme: atom-one-dark -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
```

Browse themes: https://highlightjs.org/demo

## Troubleshooting

### Snippets not saving
- Check if LocalStorage is enabled in your browser
- Ensure you're not in private/incognito mode
- Check browser storage quota

### GitHub Gist not working
- Verify your token has `gist` scope
- Check if token is expired
- Ensure you're connected to the internet

### Syntax highlighting not working
- Check browser console for errors
- Verify Highlight.js CDN is accessible
- Try refreshing the page

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Roadmap

Future enhancements:
- [ ] Code snippet templates
- [ ] Snippet versioning
- [ ] Code execution/preview
- [ ] Collaborative editing
- [ ] Import from GitHub repos
- [ ] Snippet categories/folders
- [ ] Keyboard shortcuts
- [ ] Dark/light theme toggle
- [ ] Export to different formats (Markdown, PDF)

## Support

If you encounter any issues or have questions:
1. Check the Troubleshooting section
2. Review existing GitHub issues
3. Create a new issue with details

## Acknowledgments

- [Highlight.js](https://highlightjs.org/) for syntax highlighting
- [GitHub API](https://docs.github.com/en/rest/gists) for Gist integration
- Inspired by the need for a simple, privacy-focused snippet manager

---

Made with ❤️ for developers by developers
