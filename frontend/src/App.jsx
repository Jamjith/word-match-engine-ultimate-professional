/**
 * Word Match Engine — Interactive Character Matching Tool
 * 
 * OVERVIEW:
 *   A browser-based word matching tool that displays a themed word set,
 *   lets users type freely, and scores character matches in real-time.
 * 
 * MATCHING LOGIC:
 *   - On every keystroke, ALL typed characters are compared against ALL
 *     characters in ALL words in the set.
 *   - A "match" = a typed character (case-insensitive) exists anywhere
 *     in any word. Each character position contributes independently.
 *   - Spaces and punctuation ARE counted as typed characters but do NOT
 *     match (only alphanumeric characters from the word set can match).
 *   - Backspace correctly decrements the counter by recalculating.
 * 
 * EDGE CASES HANDLED:
 *   - Empty input → score = 0, percentage = 0%
 *   - All-space input → each space counted as typed, 0 matches
 *   - Special characters → counted as typed, won't match word chars
 *   - Repeated characters → each position scored independently
 *   - Very long strings → efficient Set-based lookup, no degradation
 */

import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   CONFIGURATION — Word Set (Theme: Programming)
   Minimum 8, maximum 20 words. Easily swappable.
   ════════════════════════════════════════════════════════════════ */
const THEMES = {
  programming: {
    label: 'Programming',
    icon: '💻',
    words: ['TYPESCRIPT', 'REACT', 'TAILWIND', 'FRAMER', 'NODE', 'GRAPHQL', 'POSTGRES', 'DOCKER', 'LINUX', 'VITE', 'ZOD', 'TERMINAL'],
  },
  fruits: {
    label: 'Fruits',
    icon: '🍎',
    words: ['APPLE', 'BANANA', 'MANGO', 'ORANGE', 'GRAPE', 'PINEAPPLE', 'STRAWBERRY', 'WATERMELON', 'CHERRY', 'PEACH', 'KIWI', 'PAPAYA'],
  },
  animals: {
    label: 'Animals',
    icon: '🐾',
    words: ['TIGER', 'ELEPHANT', 'GIRAFFE', 'PENGUIN', 'DOLPHIN', 'KANGAROO', 'OCTOPUS', 'FALCON', 'PANDA', 'ZEBRA', 'CHEETAH', 'OWL'],
  },
  vehicles: {
    label: 'Vehicles',
    icon: '🚗',
    words: ['SEDAN', 'TRUCK', 'SCOOTER', 'BICYCLE', 'MOTORBIKE', 'AIRPLANE', 'HELICOPTER', 'TRAIN', 'SUBMARINE', 'YACHT', 'TRACTOR', 'ROCKET'],
  },
  planets: {
    label: 'Planets',
    icon: '🌍',
    words: ['MERCURY', 'VENUS', 'EARTH', 'MARS', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE', 'PLUTO', 'CERES', 'ERIS', 'HAUMEA'],
  },
};
const THEME_KEYS = Object.keys(THEMES);

/* ════════════════════════════════════════════════════════════════
   PURE FUNCTION — Character Matching Logic
   
   Builds a Set of all lowercase characters from the word pool,
   then checks each typed character against this Set.
   
   Returns per-character status array + aggregate counts.
   ════════════════════════════════════════════════════════════════ */
const isAlphanumeric = (c) => /^[a-z0-9]$/i.test(c);

function computeMatches(input, wordPool) {
  let matches = 0;
  let totalAlphaNum = 0;
  const totalTyped = input.length;

  const perCharStatus = Array.from(input).map((char) => {
    const lc = char.toLowerCase();
    // Spaces and punctuation: counted as typed, but excluded from matching
    if (!isAlphanumeric(lc)) {
      return { char, status: 'excluded' };
    }
    totalAlphaNum++;
    if (wordPool.has(lc)) {
      matches++;
      return { char, status: 'matched' };
    }
    return { char, status: 'unmatched' };
  });

  return { matches, totalAlphaNum, totalTyped, perCharStatus };
}

/* ════════════════════════════════════════════════════════════════
   MAIN APPLICATION COMPONENT
   ════════════════════════════════════════════════════════════════ */
export default function App() {
  const [input, setInput] = useState('');
  const [themeKey, setThemeKey] = useState('programming');
  const [darkMode, setDarkMode] = useState(true);
  const textareaRef = useRef(null);

  // Apply theme class to body
  React.useEffect(() => {
    document.body.classList.toggle('light-mode', !darkMode);
  }, [darkMode]);

  // Current theme data
  const activeTheme = THEMES[themeKey];
  const words = activeTheme.words;

  // Build character pool (Set) from all words — O(total chars) once per theme change
  const wordSetPool = useMemo(() => {
    const pool = new Set();
    words.forEach((w) => {
      for (const c of w) {
        const lc = c.toLowerCase();
        if (isAlphanumeric(lc)) pool.add(lc);
      }
    });
    return pool;
  }, [words]);

  // Compute matches — recalculated on every keystroke
  const { matches, totalAlphaNum, totalTyped, perCharStatus } = useMemo(
    () => computeMatches(input, wordSetPool),
    [input, wordSetPool]
  );

  // Percentage of alphanumeric characters that matched
  const percentage = totalAlphaNum > 0 ? Math.round((matches / totalAlphaNum) * 100) : 0;

  // Track which characters in the word set have been "hit" by user input
  const hitCharacters = useMemo(() => {
    const hits = new Set();
    for (const c of input) hits.add(c.toLowerCase());
    return hits;
  }, [input]);

  // Handlers
  const handleReset = () => {
    setInput('');
    textareaRef.current?.focus();
  };

  const handleThemeChange = (k) => {
    setThemeKey(k);
    setInput('');
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header glass">
        <div className="header__left">
          <span className="header__logo">⚡</span>
          <div>
            <h1 className="header__title">Word Match Engine</h1>
            <p className="header__subtitle">Ultimate Professional Edition</p>
          </div>
        </div>
        <div className="header__right">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode((d) => !d)}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {/* ── Score Bar ── */}
      <div className="score-bar">
        <motion.div className="score-box glass" layout>
          <span className="score-box__label">Score</span>
          <motion.span
            className="score-box__value score-box__value--primary"
            key={matches}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            {matches}
          </motion.span>
        </motion.div>
        <div className="score-divider" />
        <div className="score-box glass">
          <span className="score-box__label">Typed</span>
          <span className="score-box__value score-box__value--muted">{totalTyped}</span>
        </div>
        <div className="score-divider" />
        <div className="score-box glass">
          <span className="score-box__label">Match Rate</span>
          <span className="score-box__value score-box__value--muted">{percentage}%</span>
        </div>
      </div>

      {/* ── Rules ── */}
      <div className="rules-banner">
        <span className="rules-icon">ℹ️</span>
        <p>
          <strong>RULES:</strong> Type any characters freely. Each alphanumeric character is checked
          against all characters in the word set (case-insensitive). +1 point per match.
          Spaces & punctuation are counted as typed but do not match.
        </p>
        <button className="btn btn--outline btn--sm" onClick={handleReset}>
          ↺ Reset
        </button>
      </div>

      {/* ── Theme Picker ── */}
      <div className="theme-picker">
        <span className="theme-picker__label">Theme</span>
        <div className="theme-picker__buttons">
          {THEME_KEYS.map((k) => {
            const t = THEMES[k];
            return (
              <button
                key={k}
                className={`btn btn--theme ${k === themeKey ? 'btn--theme-active' : ''}`}
                onClick={() => handleThemeChange(k)}
              >
                <span className="btn--theme-icon">{t.icon}</span> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Word Grid (Requirement 1: Words visible & unmodified) ── */}
      <div className="word-grid">
        {words.map((word, wi) => (
          <div key={wi} className="word-card">
            <span className="word-card__text">
              {Array.from(word).map((char, ci) => {
                const hit = hitCharacters.has(char.toLowerCase());
                return (
                  <span key={ci} className={`word-char ${hit ? 'word-char--hit' : 'word-char--dim'}`}>
                    {char}
                  </span>
                );
              })}
            </span>
          </div>
        ))}
      </div>

      {/* ── Input Section (Requirement 2: Free-text, real-time) ── */}
      <div className="input-section">
        <div className="input-section__header">
          <span className="input-section__title">
            <span className="input-section__hash">#</span> Your Input
          </span>
          <button className="btn btn--outline btn--sm" onClick={handleReset}>
            ↺ Clear
          </button>
        </div>
        <div className="input-box">
          {/* Mirror overlay for colored character feedback */}
          <div className="input-mirror" aria-hidden="true">
            {input.length === 0 ? (
              <span className="input-placeholder">Start typing anything...</span>
            ) : (
              perCharStatus.map((s, i) => (
                <span
                  key={i}
                  className={
                    s.status === 'matched'
                      ? 'char-matched'
                      : s.status === 'unmatched'
                      ? 'char-unmatched'
                      : 'char-excluded'
                  }
                >
                  {s.char}
                </span>
              ))
            )}
          </div>
          <textarea
            ref={textareaRef}
            className="input-textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Start typing anything..."
            autoFocus
          />
        </div>
      </div>

      {/* ── Stats Footer (Requirement 4 & 5: Counter + visual feedback) ── */}
      <div className="stats-footer">
        <div className="stat-card">
          <span className="stat-card__label">
            <span className="stat-icon">✓</span> Matched Characters
          </span>
          <span className="stat-card__value stat-card__value--accent">{matches}</span>
          <span className="stat-card__sub">alphanumeric chars that exist in word set</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">
            <span className="stat-icon">#</span> Total Typed
          </span>
          <span className="stat-card__value">{totalTyped}</span>
          <span className="stat-card__sub">
            {totalAlphaNum} alphanumeric + {totalTyped - totalAlphaNum} spaces/punctuation
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">
            <span className="stat-icon">%</span> Match Rate
          </span>
          <span className="stat-card__value stat-card__value--accent">{percentage}%</span>
          <span className="stat-card__sub">of alphanumeric characters matched</span>
        </div>
      </div>

      {/* ── Background Orbs ── */}
      <div className="bg-orbs">
        <div className="orb orb--1" />
        <div className="orb orb--2" />
        <div className="orb orb--3" />
      </div>
    </div>
  );
}