# Placeholder Text Generator 📝

**Fast, lightweight placeholder text generator** with support for words/characters, English and Bengali content, paragraph formatting, optional numbers and emojis, theming, accessibility-first markup, and an ultra-small footprint—perfect for designers and developers.

Live demo: [Placeholder Text Generator](https://dummytext.pages.dev/)

---

## Table of Contents

- [Why this project](#why-this-project)
- [Features](#features)
- [Tech & Design Choices](#tech--design-choices)
- [Getting started](#getting-started)
- [Usage](#usage)
- [File structure](#file-structure)
- [Development notes](#development-notes)
- [Contributing](#contributing)
- [License](#license)

---

## Why this project

This is a small, practical web tool that showcases clean, accessible vanilla JavaScript, attention to performance, and i18n support (English + Bengali). It’s intentionally minimal so it can be embedded anywhere and extended into packages, CLI tools, or integrated into design systems.

---

## Features

- Generate placeholder text by **words** or **characters**
- **English** and **Bengali** lorem sources
- **Paragraph mode** with configurable paragraph size
- Optionally **include numbers** and **emojis** with frequency sliders
- **Copy to clipboard** and keyboard shortcut (Ctrl/Cmd + C)
- Light / Dark theme toggle persisted in localStorage
- Accessibility-minded (ARIA attributes, semantic markup)
- No external dependencies — tiny, fast, and static-site friendly

---

## Tech & Design Choices

- **Vanilla JS** (no build step) — good demonstration of DOM/JS fundamentals and progressive enhancement
- **Accessible**: ARIA roles, labels, and live regions to support assistive tech
- **Performance-minded**: preloads, minimal assets, and small JavaScript bundle
- **SEO-ready**: meta tags, Open Graph, structured data (JSON-LD)

---

## Getting started

Clone the repository and serve it locally using any static server:

```bash
# Clone the repository
git clone https://github.com/Zimquadery/Placeholder-Text-Generator.git
cd Placeholder-Text-Generator

# Quick local preview (Node.js):
npx serve .

# Or with Python 3:
python -m http.server 8000
```

Then open `http://localhost:5000` (or `8000`) and use `index.html` (English) or `index-bn.html` (Bengali).

---

## Usage

1. Select **Mode**: `Words` or `Characters`
2. Set **Count** (number of words/characters)
3. Choose **Language**: `English` / `Bengali`
4. Toggle **Paragraph mode** to split output into paragraphs
5. Enable **Include Numbers** or **Include Emojis** and adjust frequency sliders
6. Click **Copy to Clipboard** or press **Ctrl/Cmd + C** when the output region is focused

### Example Scenarios

- Generate 300 words of English lorem for a UI mockup
- Create short Bengali character strings for font/RTL checks

---

## File structure

```
index.html            # English UI
index-bn.html         # Bengali UI
index-en.html         # Alternate English entry
styles.css            # Styling
script.js             # Main generator logic
data/                 # Sources for lorem text
  ├─ lorem_en.txt
  └─ lorem_bn.txt
README.md
```

---

## Development notes

- Languages are loaded from `data/lorem_{lang}.txt` — add new language files to support more locales
- UI state (theme, paragraph, includeNumbers, includeEmojis) is persisted in `localStorage`
- To extend features: add unit tests around `generateWordMode()` / `generateCharMode()` and consider extracting generator logic into a small module for easier testing

---

## Contributing

Contributions are welcome! Here are some suggestions:

- Add tests for generator logic
- Add more languages
- Improve SEO previews

Please open an issue or a PR and include a short description of the change.

---

## License

This project is licensed under the [MIT License](LICENSE).
