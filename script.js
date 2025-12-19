// Configuration
const config = {
  PARAGRAPH_WORD_COUNT: 100,
  PARAGRAPH_CHAR_COUNT: 600,
  EMOJI_LIST: ['😀', '😂', '🎉', '🚀', '⭐', '❤️', '👍', '🔥', '💯', '🎯'],
  DEBOUNCE_DELAY: 100,
  MIN_COUNT: 1
};

// State management
const state = {
  mode: 'word',
  count: 100,
  language: 'en',
  paragraph: localStorage.getItem('paragraph') === 'true',
  includeNumbers: localStorage.getItem('includeNumbers') !== 'false',
  includeEmojis: localStorage.getItem('includeEmojis') === 'true',
  numberFrequency: 10,
  emojiFrequency: 5,
  theme: localStorage.getItem('theme') || 'light'
};

// Cache for lorem data
const cache = { loaded: {}, words: {}, raw: {} };
let generateTimeout;

// DOM elements
const el = {
  modeRadios: document.querySelectorAll('input[name="mode"]'),
  countInput: document.getElementById('count-input'),
  langSelect: document.getElementById('language-select'),
  paraCheck: document.getElementById('paragraph-mode'),
  numCheck: document.getElementById('include-numbers'),
  emojiCheck: document.getElementById('include-emojis'),
  numFreq: document.getElementById('number-frequency'),
  numFreqVal: document.getElementById('number-frequency-value'),
  emojiFreq: document.getElementById('emoji-frequency'),
  emojiFreqVal: document.getElementById('emoji-frequency-value'),
  outputText: document.getElementById('output-text'),
  outputStats: document.getElementById('output-stats'),
  copyBtn: document.getElementById('copy-button'),
  themeToggle: document.getElementById('theme-toggle')
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupEventListeners();
  loadLangOptions();
  generateText();
});

// Load language options
function loadLangOptions() {
  const langs = [{ code: 'en', name: 'English' }, { code: 'bn', name: 'Bengali' }];
  el.langSelect.innerHTML = langs.map(l => `<option value="${l.code}">${l.name}</option>`).join('');
}

// Initialize theme
function initTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  updateThemeIcon();
}

// Update theme icon
function updateThemeIcon() {
  const icon = state.theme === 'dark' ? '☀️' : '🌙';
  if (el.themeToggle) el.themeToggle.querySelector('.theme-icon').textContent = icon;
}

// Setup event listeners
function setupEventListeners() {
  // Mode toggle
  el.modeRadios.forEach(radio => radio.addEventListener('change', e => {
    state.mode = e.target.value;
    debouncedGenerate();
  }));

  // Count input
  el.countInput.addEventListener('input', e => {
    state.count = Math.max(config.MIN_COUNT, parseInt(e.target.value) || config.MIN_COUNT);
    debouncedGenerate();
  });

  // Language selection
  el.langSelect.addEventListener('change', async e => {
    state.language = e.target.value;
    await loadLorem(state.language);
    debouncedGenerate();
  });

  // Paragraph toggle
  if (el.paraCheck) {
    el.paraCheck.checked = state.paragraph;
    el.paraCheck.addEventListener('change', e => {
      state.paragraph = e.target.checked;
      localStorage.setItem('paragraph', state.paragraph);
      debouncedGenerate();
    });
  }

  // Numbers toggle
  el.numCheck.checked = state.includeNumbers;
  el.numCheck.addEventListener('change', e => {
    state.includeNumbers = e.target.checked;
    localStorage.setItem('includeNumbers', state.includeNumbers);
    debouncedGenerate();
  });

  // Emojis toggle
  el.emojiCheck.checked = state.includeEmojis;
  el.emojiCheck.addEventListener('change', e => {
    state.includeEmojis = e.target.checked;
    localStorage.setItem('includeEmojis', state.includeEmojis);
    debouncedGenerate();
  });

  // Number frequency
  el.numFreq.addEventListener('input', e => {
    state.numberFrequency = parseInt(e.target.value);
    el.numFreqVal.textContent = state.numberFrequency + '%';
    debouncedGenerate();
  });

  // Emoji frequency
  el.emojiFreq.addEventListener('input', e => {
    state.emojiFrequency = parseInt(e.target.value);
    el.emojiFreqVal.textContent = state.emojiFrequency + '%';
    debouncedGenerate();
  });

  // Theme toggle
  el.themeToggle?.addEventListener('click', toggleTheme);

  // Copy button
  el.copyBtn?.addEventListener('click', copyText);
  document.addEventListener('keydown', handleKeyboard);
}

// Debounced text generation
function debouncedGenerate() {
  clearTimeout(generateTimeout);
  generateTimeout = setTimeout(generateText, config.DEBOUNCE_DELAY);
}

// Toggle theme
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', state.theme);
  document.documentElement.setAttribute('data-theme', state.theme);
  updateThemeIcon();
}

// Load lorem data
async function loadLorem(lang) {
  if (cache.loaded[lang]) return;

  try {
    const response = await fetch(`data/lorem_${lang}.txt`);
    if (!response.ok) throw new Error(`Failed to load lorem for ${lang}`);
    const text = (await response.text()).trim();
    cache.raw[lang] = text;
    cache.words[lang] = text.split(/\s+/);
    cache.loaded[lang] = true;
  } catch (error) {
    console.error('Error loading lorem data:', error);
    cache.raw[lang] = '';
    cache.words[lang] = [];
    cache.loaded[lang] = true;
  }
}

// Generate text
async function generateText() {
  await loadLorem(state.language);
  const text = state.mode === 'word' ? generateWordMode() : generateCharMode();
  const output = state.paragraph ? formatParagraphs(text, state.mode) : text;
  el.outputText.textContent = output;
  updateStats(output);
}

// Generate word mode text
function generateWordMode() {
  const words = cache.words[state.language] || [];
  if (!words.length) {
    el.outputText.textContent = '';
    el.outputStats.textContent = 'No lorem data available';
    return '';
  }

  const result = [];
  let count = 0, idx = 0;

  while (count < state.count) {
    let word = words[idx % words.length];

    const insertNum = state.includeNumbers && Math.random() * 100 < state.numberFrequency;
    const insertEmoji = state.includeEmojis && Math.random() * 100 < state.emojiFrequency;

    if (insertNum && (!insertEmoji || Math.random() > 0.5)) {
      result.push(`${word}${Math.floor(Math.random() * 10)}`);
    } else if (insertEmoji) {
      result.push(`${word}${getRandomEmoji()}`);
    } else {
      result.push(word);
    }

    count++;
    idx++;
  }

  return result.join(' ');
}

// Generate character mode text
function generateCharMode() {
  const lorem = cache.raw[state.language] || '';
  if (!lorem.length) {
    el.outputText.textContent = '';
    el.outputStats.textContent = 'No lorem data available';
    return '';
  }

  const result = [];
  let charIdx = 0, charCount = 0;

  while (charCount < state.count) {
    if (state.includeNumbers && Math.random() * 100 < state.numberFrequency) {
      result.push(Math.floor(Math.random() * 10));
      charCount++;
    } else if (state.includeEmojis && Math.random() * 100 < state.emojiFrequency && charCount + 2 <= state.count) {
      result.push(getRandomEmoji());
      charCount += 2;
    } else {
      result.push(lorem[charIdx % lorem.length]);
      charIdx++;
      charCount++;
    }
  }

  return result.join('');
}

// Format into paragraphs
function formatParagraphs(text, mode) {
  if (mode === 'word') {
    const words = text.split(/\s+/).filter(w => w.length);
    const paras = [];
    let currentPara = [], wordCount = 0;

    for (const word of words) {
      currentPara.push(word);
      wordCount++;

      if (wordCount >= config.PARAGRAPH_WORD_COUNT) {
        paras.push(currentPara.join(' '));
        currentPara = [];
        wordCount = 0;
      }
    }

    if (currentPara.length) paras.push(currentPara.join(' '));
    return paras.map(p => p + '\n\n').join('').trim();
  } else {
    const paras = [];
    let currentPara = '';
    let charCount = 0;

    for (let i = 0; i < text.length; i++) {
      currentPara += text[i];
      charCount++;

      if (charCount >= config.PARAGRAPH_CHAR_COUNT && (text[i] === ' ' || text[i] === '\n')) {
        paras.push(currentPara.trim());
        currentPara = '';
        charCount = 0;
      }
    }

    if (currentPara.length) paras.push(currentPara.trim());
    return paras.map(p => p + '\n\n').join('').trim();
  }
}

// Update statistics
function updateStats(text) {
  const words = text.split(/\s+/).filter(w => w.length);
  el.outputStats.textContent = `Words: ${words.length} | Characters: ${text.length}`;
}

// Get random emoji
function getRandomEmoji() {
  return config.EMOJI_LIST[Math.floor(Math.random() * config.EMOJI_LIST.length)];
}

// Handle keyboard events
function handleKeyboard(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !isInputFocused()) {
    e.preventDefault();
    if (el.outputText.textContent) copyText();
  }
}

// Check if input is focused
function isInputFocused() {
  const tag = document.activeElement.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

// Copy text to clipboard
async function copyText() {
  const text = el.outputText.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  const original = el.copyBtn.textContent;
  el.copyBtn.textContent = 'Copied!';
  el.copyBtn.setAttribute('aria-pressed', 'true');

  setTimeout(() => {
    el.copyBtn.textContent = original;
    el.copyBtn.setAttribute('aria-pressed', 'false');
  }, 2000);
}