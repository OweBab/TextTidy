# TextTidy

TextTidy is a small browser tool for cleaning up messy copied text. Paste text from a PDF, email, or website, choose what to fix, and copy the cleaned result.

## Features

- **Fix hard line breaks** – Joins lines that were awkwardly wrapped by PDFs or emails.
- **Whitespace cleanup** – Removes extra spaces, trims line edges, and optionally removes blank lines.
- **Character cleanup** – Straightens curly quotes, normalizes dashes, cleans bullet characters, and removes hidden spacing characters.
- **Find & replace** – Optional find/replace pass before cleanup (case-sensitive toggle).
- **Extra cleanup** – Remove duplicate lines.
- **Case options** – Keep as-is, lowercase, UPPERCASE, Title Case, or Sentence case.
- **Presets** – Quick presets for common copy/paste messes.
- **Live stats** – Character, word, and line counts for input and output.
- **Import/export** – Load/drop a text file, copy the result, download a `.txt` file, or send the result back to input for another pass.
- **Local-only** – Runs in your browser. Nothing is uploaded.
- **Auto-save** – Your settings and draft text are saved in LocalStorage.
- **Offline-ready** – Includes a basic manifest and service worker.

## How to use

1. Open `index.html` in a browser (or visit the GitHub Pages site).
2. Paste text (or load/drop a `.txt` file).
3. Choose cleanup options.
4. Copy or download the cleaned result.

## Run locally

No build step required. Open `index.html` in a modern browser.

## Project structure

```text
TextTidy/
├── index.html      # App structure
├── styles.css      # Styling and themes
├── app.js          # Cleanup logic and UI behavior
├── favicon.svg     # Site icon
├── manifest.json   # PWA manifest
├── sw.js           # Simple offline cache
├── LICENSE         # MIT license
└── README.md
```

## License

This project is licensed under the [MIT License](LICENSE).
