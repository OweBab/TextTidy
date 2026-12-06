(() => {
  'use strict';

  const STORAGE_KEY = 'texttidy_v1';

  const el = {
    themeToggle: document.getElementById('themeToggle'),
    themeLabel: document.getElementById('themeLabel'),
    inputText: document.getElementById('inputText'),
    outputText: document.getElementById('outputText'),
    inputStats: document.getElementById('inputStats'),
    outputStats: document.getElementById('outputStats'),
    changeStats: document.getElementById('changeStats'),
    cleanBtn: document.getElementById('cleanBtn'),
    copyBtn: document.getElementById('copyBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    clearInput: document.getElementById('clearInput'),
    fileInput: document.getElementById('fileInput'),
    presetPdf: document.getElementById('presetPdf'),
    presetPlain: document.getElementById('presetPlain'),
    autoClean: document.getElementById('autoClean'),
    caseMode: document.getElementById('caseMode'),
    optLineBreaks: document.getElementById('optLineBreaks'),
    optExtraSpaces: document.getElementById('optExtraSpaces'),
    optTrimLines: document.getElementById('optTrimLines'),
    optBlankLines: document.getElementById('optBlankLines'),
    optQuotes: document.getElementById('optQuotes'),
    optDashes: document.getElementById('optDashes'),
    optBullets: document.getElementById('optBullets'),
    optNonAscii: document.getElementById('optNonAscii'),
    optDuplicates: document.getElementById('optDuplicates'),
    findText: document.getElementById('findText'),
    replaceText: document.getElementById('replaceText'),
    findCase: document.getElementById('findCase'),
    useResultBtn: document.getElementById('useResultBtn')
  };

  const defaults = {
    theme: 'dark',
    input: '',
    autoClean: true,
    caseMode: 'none',
    findText: '',
    replaceText: '',
    findCase: false,
    options: {
      lineBreaks: true,
      extraSpaces: true,
      trimLines: true,
      blankLines: false,
      quotes: true,
      dashes: false,
      bullets: false,
      nonAscii: true,
      duplicates: false
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  const saved = loadState();
  const state = {
    theme: saved && saved.theme === 'light' ? 'light' : 'dark',
    autoClean: saved && typeof saved.autoClean === 'boolean' ? saved.autoClean : defaults.autoClean,
    caseMode: ['none', 'lower', 'upper', 'title', 'sentence'].includes(saved && saved.caseMode) ? saved.caseMode : defaults.caseMode,
    findText: saved && typeof saved.findText === 'string' ? saved.findText : defaults.findText,
    replaceText: saved && typeof saved.replaceText === 'string' ? saved.replaceText : defaults.replaceText,
    findCase: saved && typeof saved.findCase === 'boolean' ? saved.findCase : defaults.findCase,
    options: {
      lineBreaks: saved && saved.options && typeof saved.options.lineBreaks === 'boolean' ? saved.options.lineBreaks : defaults.options.lineBreaks,
      extraSpaces: saved && saved.options && typeof saved.options.extraSpaces === 'boolean' ? saved.options.extraSpaces : defaults.options.extraSpaces,
      trimLines: saved && saved.options && typeof saved.options.trimLines === 'boolean' ? saved.options.trimLines : defaults.options.trimLines,
      blankLines: saved && saved.options && typeof saved.options.blankLines === 'boolean' ? saved.options.blankLines : defaults.options.blankLines,
      quotes: saved && saved.options && typeof saved.options.quotes === 'boolean' ? saved.options.quotes : defaults.options.quotes,
      dashes: saved && saved.options && typeof saved.options.dashes === 'boolean' ? saved.options.dashes : defaults.options.dashes,
      bullets: saved && saved.options && typeof saved.options.bullets === 'boolean' ? saved.options.bullets : defaults.options.bullets,
      nonAscii: saved && saved.options && typeof saved.options.nonAscii === 'boolean' ? saved.options.nonAscii : defaults.options.nonAscii,
      duplicates: saved && saved.options && typeof saved.options.duplicates === 'boolean' ? saved.options.duplicates : defaults.options.duplicates
    }
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        autoClean: state.autoClean,
        caseMode: state.caseMode,
        options: state.options,
        input: el.inputText.value,
        findText: state.findText,
        replaceText: state.replaceText,
        findCase: state.findCase
      }));
    } catch (e) {
      // ignore
    }
  }

  // ---------- Stats ----------
  function getStats(text) {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
    return { chars, words, lines };
  }

  function formatStats(stats) {
    return stats.chars + ' chars · ' + stats.words + ' words · ' + stats.lines + ' lines';
  }

  function renderStats() {
    const inStats = getStats(el.inputText.value);
    const outStats = getStats(el.outputText.value);
    el.inputStats.textContent = formatStats(inStats);

    if (!el.outputText.value) {
      el.outputStats.textContent = '0 chars · 0 words · 0 lines';
      el.changeStats.textContent = 'No changes yet';
      return;
    }

    el.outputStats.textContent = formatStats(outStats);
    const diff = outStats.chars - inStats.chars;
    if (diff === 0) {
      el.changeStats.textContent = 'Same length as original';
    } else if (diff < 0) {
      el.changeStats.textContent = Math.abs(diff) + ' chars removed';
    } else {
      el.changeStats.textContent = diff + ' chars added';
    }
  }

  // ---------- Cleaning ----------
  function cleanText(input) {
    let text = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    // Find & replace (before cleanup)
    if (state.findText) {
      text = applyFindReplace(text, state.findText, state.replaceText, state.findCase);
    }

    if (state.options.nonAscii) {
      // Replace non-breaking spaces with normal spaces, remove zero-width chars
      text = text
        .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
        .replace(/[\u200B-\u200D\uFEFF]/g, '');
    }

    if (state.options.bullets) {
      text = text.replace(/^[ \t]*[•·▪▸►◦‣⁃]\s*/gm, '- ');
    }

    if (state.options.quotes) {
      text = text
        .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
        .replace(/[\u201C\u201D\u201E\u2033]/g, '"');
    }

    if (state.options.dashes) {
      text = text.replace(/[\u2012\u2013\u2014\u2015]/g, '-');
    }

    if (state.options.lineBreaks) {
      text = unwrapHardLineBreaks(text);
    }

    if (state.options.trimLines) {
      text = text.split('\n').map(line => line.trim()).join('\n');
    }

    if (state.options.extraSpaces) {
      // Collapse horizontal whitespace but preserve newlines
      text = text.replace(/[ \t]{2,}/g, ' ');
      // Also clean space before punctuation in common cases
      text = text.replace(/ \n/g, '\n').replace(/\n /g, '\n');
    }

    if (state.options.blankLines) {
      text = text.split('\n').filter(line => line.trim().length > 0).join('\n');
    } else {
      // Collapse 3+ blank lines to 2
      text = text.replace(/\n{3,}/g, '\n\n');
    }

    if (state.options.duplicates) {
      const seen = new Set();
      const kept = [];
      text.split('\n').forEach(line => {
        const key = line;
        if (seen.has(key)) return;
        seen.add(key);
        kept.push(line);
      });
      text = kept.join('\n');
    }

    text = applyCase(text, state.caseMode);

    return text.trim();
  }

  function applyFindReplace(text, find, replace, caseSensitive) {
    if (!find) return text;
    if (caseSensitive) {
      return text.split(find).join(replace);
    }
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'gi');
    return text.replace(re, replace);
  }

  function unwrapHardLineBreaks(text) {
    // Split into paragraphs by blank lines
    const paragraphs = text.split(/\n\s*\n/);
    return paragraphs.map(unwrapParagraph).join('\n\n');
  }

  function unwrapParagraph(paragraph) {
    const lines = paragraph.split('\n');
    if (lines.length <= 1) return paragraph;

    let out = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const next = lines[i + 1];

      if (i === 0) {
        out = line;
        continue;
      }

      const prev = lines[i - 1];
      const prevTrimmed = prev.trimEnd();
      const currentTrimmed = line.trimStart();

      // Keep break before list-like lines
      if (/^\s*([-*]|\d+[.)]|[a-zA-Z][.)])\s+/.test(line)) {
        out += '\n' + line;
        continue;
      }

      // Keep break if previous line looks like a heading (short, no ending punctuation)
      if (prevTrimmed.length > 0 && prevTrimmed.length < 60 && !/[.!?:;,]$/.test(prevTrimmed) && /^[A-Z0-9]/.test(prevTrimmed) && !/[a-z]$/.test(prevTrimmed)) {
        // Could be a heading; but this is heuristic. Only keep break if next line starts a new thought.
        // Safer to just join in most cases. We'll not force break here.
      }

      // Hyphenated word break: join without space
      if (prevTrimmed.endsWith('-') && /^[a-z]/.test(currentTrimmed)) {
        out = out.trimEnd().slice(0, -1) + currentTrimmed;
        continue;
      }

      // Normal unwrap: join with a space
      out = out.trimEnd() + ' ' + currentTrimmed;
    }
    return out;
  }

  function applyCase(text, mode) {
    if (mode === 'lower') return text.toLowerCase();
    if (mode === 'upper') return text.toUpperCase();
    if (mode === 'title') return toTitleCase(text);
    if (mode === 'sentence') return toSentenceCase(text);
    return text;
  }

  function toTitleCase(text) {
    const small = new Set(['a','an','and','as','at','but','by','for','in','nor','of','on','or','so','the','to','up','yet']);
    return text.toLowerCase().replace(/[A-Za-z0-9À-ÿ]+('[A-Za-z0-9À-ÿ]+)?/g, (word, _apos, offset, str) => {
      const isFirst = offset === 0 || /[\n.!?]\s*$/.test(str.slice(0, offset));
      if (!isFirst && small.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
  }

  function toSentenceCase(text) {
    const lower = text.toLowerCase();
    return lower.replace(/(^\s*[a-zÀ-ÿ])|([.!?]\s+[a-zÀ-ÿ])|(\n\s*[a-zÀ-ÿ])/g, (match) => match.toUpperCase());
  }

  // ---------- Actions ----------
  function runClean() {
    const input = el.inputText.value;
    if (!input) {
      el.outputText.value = '';
      renderStats();
      return;
    }
    el.outputText.value = cleanText(input);
    renderStats();
  }

  function maybeAutoClean() {
    if (state.autoClean) runClean();
    else renderStats();
  }

  function copyResult() {
    const text = el.outputText.value;
    if (!text) return;
    const onSuccess = () => {
      el.copyBtn.textContent = 'Copied!';
      setTimeout(() => { el.copyBtn.textContent = 'Copy result'; }, 1200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
    } else {
      fallbackCopy(text, onSuccess);
    }
  }

  function fallbackCopy(text, onSuccess) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function downloadResult() {
    const text = el.outputText.value;
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleaned-text.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    el.inputText.value = '';
    el.outputText.value = '';
    renderStats();
    saveState();
  }

  function useResultAsInput() {
    const text = el.outputText.value;
    if (!text) return;
    el.inputText.value = text;
    renderStats();
    if (state.autoClean) runClean();
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleFileImport(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      el.inputText.value = text;
      maybeAutoClean();
      saveState();
    } catch (e) {
      // ignore
    } finally {
      event.target.value = '';
    }
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  async function handleDrop(event) {
    const dt = event.dataTransfer;
    if (!dt) return;
    if (dt.files && dt.files.length > 0) {
      try {
        const text = await readFileAsText(dt.files[0]);
        el.inputText.value = text;
        maybeAutoClean();
        saveState();
      } catch (e) {}
      return;
    }
    const text = dt.getData('text/plain');
    if (text) {
      el.inputText.value = text;
      maybeAutoClean();
      saveState();
    }
  }

  // ---------- Presets ----------
  function applyPreset(name) {
    if (name === 'pdf') {
      setOptions({
        lineBreaks: true,
        extraSpaces: true,
        trimLines: true,
        blankLines: false,
        quotes: true,
        dashes: false,
        bullets: false,
        nonAscii: true
      });
      state.caseMode = 'none';
    } else if (name === 'plain') {
      setOptions({
        lineBreaks: false,
        extraSpaces: true,
        trimLines: true,
        blankLines: true,
        quotes: false,
        dashes: false,
        bullets: false,
        nonAscii: true
      });
      state.caseMode = 'none';
    }
    syncControls();
    maybeAutoClean();
    saveState();
  }

  function setOptions(opts) {
    Object.keys(opts).forEach(key => {
      state.options[key] = opts[key];
    });
  }

  function syncControls() {
    el.optLineBreaks.checked = state.options.lineBreaks;
    el.optExtraSpaces.checked = state.options.extraSpaces;
    el.optTrimLines.checked = state.options.trimLines;
    el.optBlankLines.checked = state.options.blankLines;
    el.optQuotes.checked = state.options.quotes;
    el.optDashes.checked = state.options.dashes;
    el.optBullets.checked = state.options.bullets;
    el.optNonAscii.checked = state.options.nonAscii;
    el.optDuplicates.checked = state.options.duplicates;
    el.autoClean.checked = state.autoClean;
    el.caseMode.value = state.caseMode;
    el.findText.value = state.findText;
    el.replaceText.value = state.replaceText;
    el.findCase.checked = state.findCase;
  }

  function readControls() {
    state.options.lineBreaks = el.optLineBreaks.checked;
    state.options.extraSpaces = el.optExtraSpaces.checked;
    state.options.trimLines = el.optTrimLines.checked;
    state.options.blankLines = el.optBlankLines.checked;
    state.options.quotes = el.optQuotes.checked;
    state.options.dashes = el.optDashes.checked;
    state.options.bullets = el.optBullets.checked;
    state.options.nonAscii = el.optNonAscii.checked;
    state.options.duplicates = el.optDuplicates.checked;
    state.autoClean = el.autoClean.checked;
    state.caseMode = el.caseMode.value;
    state.findText = el.findText.value;
    state.replaceText = el.replaceText.value;
    state.findCase = el.findCase.checked;
  }

  // ---------- Theme ----------
  function renderTheme() {
    document.body.classList.toggle('theme-light', state.theme === 'light');
    const isLight = state.theme === 'light';
    el.themeToggle.setAttribute('aria-pressed', String(isLight));
    el.themeLabel.textContent = isLight ? 'Dark mode' : 'Light mode';
  }

  // ---------- Bind ----------
  function bindEvents() {
    el.themeToggle.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      renderTheme();
      saveState();
    });

    el.cleanBtn.addEventListener('click', () => {
      readControls();
      runClean();
      saveState();
    });

    el.copyBtn.addEventListener('click', copyResult);
    el.downloadBtn.addEventListener('click', downloadResult);
    el.useResultBtn.addEventListener('click', useResultAsInput);
    el.clearInput.addEventListener('click', clearAll);
    el.fileInput.addEventListener('change', handleFileImport);
    el.presetPdf.addEventListener('click', () => applyPreset('pdf'));
    el.presetPlain.addEventListener('click', () => applyPreset('plain'));

    el.inputText.addEventListener('input', () => {
      renderStats();
      if (state.autoClean) {
        runClean();
      }
      saveState();
    });

    const optionInputs = [
      el.optLineBreaks, el.optExtraSpaces, el.optTrimLines, el.optBlankLines,
      el.optQuotes, el.optDashes, el.optBullets, el.optNonAscii, el.optDuplicates,
      el.autoClean, el.caseMode, el.findCase
    ];
    optionInputs.forEach(input => {
      input.addEventListener('change', () => {
        readControls();
        if (state.autoClean) runClean();
        else renderStats();
        saveState();
      });
    });

    [el.findText, el.replaceText].forEach(input => {
      input.addEventListener('input', () => {
        readControls();
        if (state.autoClean) runClean();
        else renderStats();
        saveState();
      });
    });

    // Drag/drop
    ['dragenter', 'dragover'].forEach(evt => {
      el.inputText.addEventListener(evt, (e) => { e.preventDefault(); el.inputText.classList.add('is-dragover'); });
    });
    ['dragleave', 'drop'].forEach(evt => {
      el.inputText.addEventListener(evt, (e) => { e.preventDefault(); el.inputText.classList.remove('is-dragover'); });
    });
    el.inputText.addEventListener('drop', handleDrop);
  }

  function init() {
    // Restore input
    el.inputText.value = (saved && typeof saved.input === 'string') ? saved.input : '';
    syncControls();
    renderTheme();
    bindEvents();
    if (state.autoClean && el.inputText.value) {
      runClean();
    } else {
      renderStats();
    }
    registerServiceWorker();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
