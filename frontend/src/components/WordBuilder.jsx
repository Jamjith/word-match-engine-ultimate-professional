// Word Builder — drag & drop game component
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LevelMap from './LevelMap.jsx';

const EMOJI_MAP = {
  CAT:'🐱',DOG:'🐕',SUN:'☀️',STAR:'⭐',FIRE:'🔥',MOON:'🌙',TREE:'🌳',FISH:'🐟',
  BIRD:'🐦',ROSE:'🌹',RAIN:'🌧️',SNOW:'❄️',LION:'🦁',BEAR:'🐻',CAKE:'🎂',BOOK:'📚',
  BELL:'🔔',RING:'💍',GIFT:'🎁',LAMP:'💡',BOAT:'⛵',LEAF:'🍃',WAVE:'🌊',ROCK:'🪨',
  APPLE:'🍎',HEART:'❤️',CROWN:'👑',HORSE:'🐴',CLOUD:'☁️',GRAPE:'🍇',OCEAN:'🌊',
  TIGER:'🐯',EAGLE:'🦅',SNAKE:'🐍',PIZZA:'🍕',MUSIC:'🎵',CANDY:'🍬',GHOST:'👻',
  ROBOT:'🤖',MAGIC:'✨',EARTH:'🌍',STORM:'⛈️',LEMON:'🍋',PEACH:'🍑',MANGO:'🥭',
  PANDA:'🐼',ZEBRA:'🦓',FLAME:'🔥',PEARL:'📿',ICE:'🧊',PIG:'🐷',OWL:'🦉',
  BEE:'🐝',ANT:'🐜',BAT:'🦇',EGG:'🥚',GEM:'💎',KEY:'🔑',PIE:'🥧',CUP:'☕',
  HAT:'🎩',BUS:'🚌',CAR:'🚗',AXE:'🪓',BOW:'🏹',FOX:'🦊',RAM:'🐏',YAK:'🐃',
  CORN:'🌽',FROG:'🐸',GOAT:'🐐',KITE:'🪁',NEST:'🪺',SHIP:'🚢',WOLF:'🐺',SOCK:'🧦',
  DRUM:'🥁',SWAN:'🦢',CRAB:'🦀',DUCK:'🦆',DEER:'🦌',SEAL:'🦭',MILK:'🥛',BOMB:'💣',
  DRAGON:'🐉',MONKEY:'🐒',ROCKET:'🚀',PLANET:'🪐',CHERRY:'🍒',BANANA:'🍌',TURTLE:'🐢',
  SPIDER:'🕷️',CASTLE:'🏰',HAMMER:'🔨',TROPHY:'🏆',RABBIT:'🐇',FLOWER:'🌸',CANDLE:'🕯️',
};

const VALID_WORDS = Object.keys(EMOJI_MAP);

const LEVEL_CONFIG = [
  { letters: 8, time: 120, minLen: 3, label: 'Level 1 — Beginner' },
  { letters: 10, time: 100, minLen: 3, label: 'Level 2 — Easy' },
  { letters: 12, time: 90, minLen: 4, label: 'Level 3 — Medium' },
  { letters: 14, time: 75, minLen: 4, label: 'Level 4 — Hard' },
  { letters: 16, time: 60, minLen: 5, label: 'Level 5 — Expert' },
];

function pickLetters(count) {
  // pick random valid words, extract their letters, shuffle
  const shuffled = [...VALID_WORDS].sort(() => Math.random() - 0.5);
  let pool = '';
  for (const w of shuffled) {
    if (pool.length >= count) break;
    pool += w;
  }
  const arr = pool.slice(0, count).split('').sort(() => Math.random() - 0.5);
  return arr.map((ch, i) => ({ id: i, letter: ch, used: false }));
}

export default function WordBuilder({ user, onLogout, onNavigate, dark, onToggleTheme, ThemeToggle }) {
  const storageKey = `wm_wb_progress_${user}`;
  const [level, setLevel] = useState(0);
  const [wbUnlocked, setWbUnlocked] = useState(() => parseInt(localStorage.getItem(storageKey) || '0'));
  const [showMap, setShowMap] = useState(true);
  const [tiles, setTiles] = useState([]);
  const [dropZone, setDropZone] = useState([]);
  const [found, setFound] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState('');
  const [hintsLeft, setHintsLeft] = useState(3);
  const timerRef = useRef(null);
  const cfg = LEVEL_CONFIG[level];

  const startGame = () => {
    setTiles(pickLetters(cfg.letters));
    setDropZone([]);
    setFound([]);
    setScore(0);
    setTimeLeft(cfg.time);
    setGameActive(true);
    setFeedback('');
    setHint('');
    setHintsLeft(3);
    setShowMap(false);
  };

  useEffect(() => {
    if (!gameActive) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); setGameActive(false); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [gameActive]);

  // Save score when game ends
  useEffect(() => {
    if (gameActive || score === 0) return;
    if (found.length >= 3 && level >= wbUnlocked) {
      const next = level + 1;
      setWbUnlocked(next);
      localStorage.setItem(storageKey, String(next));
    }
    const lb = JSON.parse(localStorage.getItem('wm_leaderboard') || '[]');
    lb.push({ user, score, moves: found.length, time: cfg.time - timeLeft, date: new Date().toISOString(), game: 'Word Builder' });
    lb.sort((a, b) => b.score - a.score);
    localStorage.setItem('wm_leaderboard', JSON.stringify(lb.slice(0, 50)));
  }, [gameActive]);

  const addToZone = (tile) => {
    if (!gameActive || tile.used) return;
    setTiles(p => p.map(t => t.id === tile.id ? { ...t, used: true } : t));
    setDropZone(p => [...p, tile]);
  };

  const removeFromZone = (idx) => {
    if (!gameActive) return;
    const tile = dropZone[idx];
    setTiles(p => p.map(t => t.id === tile.id ? { ...t, used: false } : t));
    setDropZone(p => p.filter((_, i) => i !== idx));
  };

  const clearZone = () => {
    if (!gameActive) return;
    const ids = dropZone.map(t => t.id);
    setTiles(p => p.map(t => ids.includes(t.id) ? { ...t, used: false } : t));
    setDropZone([]);
    setFeedback('');
  };

  const submitWord = () => {
    if (!gameActive) return;
    const word = dropZone.map(t => t.letter).join('');
    if (word.length < cfg.minLen) { setFeedback(`Min ${cfg.minLen} letters!`); return; }
    if (found.some(f => f.word === word)) { setFeedback('Already found!'); return; }
    const emoji = EMOJI_MAP[word];
    if (emoji) {
      const pts = word.length * 10 + (word.length >= 6 ? 20 : 0);
      setScore(s => s + pts);
      setFound(p => [...p, { word, emoji }]);
      setFeedback(`+${pts} pts!`);
      // return tiles and regenerate some
      setDropZone([]);
      setTiles(p => {
        const fresh = p.map(t => ({ ...t, used: false }));
        return fresh;
      });
    } else {
      setFeedback('Not a valid word!');
    }
  };

  // Drag handlers
  const onDragStart = (e, tile) => { e.dataTransfer.setData('tileId', String(tile.id)); };
  const onDropToZone = (e) => {
    e.preventDefault();
    const id = parseInt(e.dataTransfer.getData('tileId'));
    const tile = tiles.find(t => t.id === id);
    if (tile && !tile.used) addToZone(tile);
  };

  return (
    <div className="game-page">
      <header className="topbar glass">
        <div className="topbar__left">
          <button className="nav-icon" onClick={() => onNavigate('home')} title="Home">🏠</button>
          <span className="topbar__title">🔤 WORD BUILDER</span>
        </div>
        <div className="topbar__right">
          <button className="nav-icon" onClick={() => onNavigate('wordmatch')} title="Word Match">⌨️</button>
          <button className="nav-icon" onClick={() => onNavigate('cardflip')} title="Card Flip">🃏</button>
          <button className="nav-icon" onClick={() => onNavigate('leaderboard')} title="Leaderboard">🏆</button>
          <span className="topbar__user">👤 {user}</span>
          {ThemeToggle && <ThemeToggle dark={dark} onToggle={onToggleTheme} />}
          <button className="btn btn--ghost btn--danger-text" onClick={onLogout}>Logout</button>
        </div>
      </header>

      {/* Level Map */}
      {showMap && !gameActive ? (
        <LevelMap
          levels={LEVEL_CONFIG}
          currentLevel={level}
          unlockedLevel={wbUnlocked + 1}
          onSelect={(i) => { setLevel(i); startGame(); }}
          gameTitle="WORD BUILDER"
          gameIcon="🔤"
        />
      ) : !gameActive ? (
        <div className="level-bar">
          <button className="btn btn--outline btn--sm" onClick={() => setShowMap(true)}>🗺️ Level Map</button>
          <button className="btn btn--primary" onClick={startGame}>▶ Restart {cfg.label}</button>
        </div>
      ) : null}

      {gameActive && (
        <>
          {/* Timer & Score */}
          <div className="wb-stats">
            <div className="stat glass"><span className="stat__label">Score</span><span className="stat__value">{score}</span></div>
            <div className="stat glass"><span className="stat__label">Words</span><span className="stat__value">{found.length}</span></div>
            <div className="timer">
              <div className="timer__bar" style={{ width: `${(timeLeft / cfg.time) * 100}%`, background: timeLeft <= 15 ? 'var(--danger)' : undefined }} />
              <span className="timer__text">{timeLeft}s</span>
            </div>
            <button className="btn btn--outline btn--sm" onClick={() => {
              if (hintsLeft <= 0) return;
              const unused = VALID_WORDS.filter(w => w.length >= cfg.minLen && !found.some(f => f.word === w));
              if (unused.length === 0) return;
              const pick = unused[Math.floor(Math.random() * unused.length)];
              setHint(`Try making: ${pick} ${EMOJI_MAP[pick]}`);
              setHintsLeft(h => h - 1);
            }} disabled={hintsLeft <= 0}>💡 Hint ({hintsLeft})</button>
          </div>
          {hint && <div className="wf-hint glass" style={{margin:'0 24px'}}>{hint}</div>}

          {/* Letter tiles */}
          <div className="wb-tiles">
            {tiles.map(t => (
              <motion.button
                key={t.id}
                className={`wb-tile ${t.used ? 'wb-tile--used' : ''}`}
                onClick={() => addToZone(t)}
                draggable={!t.used}
                onDragStart={e => onDragStart(e, t)}
                whileHover={!t.used ? { scale: 1.1, y: -4 } : {}}
                whileTap={!t.used ? { scale: 0.95 } : {}}
                layout
              >
                {t.letter}
              </motion.button>
            ))}
          </div>

          {/* Drop zone */}
          <div className="wb-drop" onDragOver={e => e.preventDefault()} onDrop={onDropToZone}>
            <span className="wb-drop__label">{dropZone.length === 0 ? 'Click or drag letters here...' : ''}</span>
            <div className="wb-drop__letters">
              {dropZone.map((t, i) => (
                <motion.button key={i} className="wb-drop-letter" onClick={() => removeFromZone(i)}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} layout>
                  {t.letter}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="wb-actions">
            <button className="btn btn--primary" onClick={submitWord} disabled={dropZone.length < cfg.minLen}>✓ Submit Word</button>
            <button className="btn btn--outline" onClick={clearZone}>✕ Clear</button>
            {feedback && <motion.span className={`wb-feedback ${feedback.startsWith('+') ? 'wb-feedback--ok' : 'wb-feedback--err'}`}
              key={feedback} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>{feedback}</motion.span>}
          </div>
        </>
      )}

      {/* Found words */}
      {found.length > 0 && (
        <div className="wb-found">
          <h3 className="wb-found__title">Words Found</h3>
          <div className="wb-found__list">
            {found.map((f, i) => (
              <motion.div key={i} className="wb-found__item glass" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                <span className="wb-found__emoji">{f.emoji}</span>
                <span className="wb-found__word">{f.word}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Game over */}
      {!gameActive && found.length > 0 && (
        <motion.div className="wb-gameover glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2>⏰ Time's Up!</h2>
          <p>Score: <strong>{score}</strong> — {found.length} words found</p>
          <div className="overlay__actions">
            <button className="btn btn--primary" onClick={startGame}>Play Again</button>
            <button className="btn btn--ghost" onClick={() => onNavigate('leaderboard')}>Leaderboard</button>
          </div>
        </motion.div>
      )}

      <div className="bg-orbs"><div className="orb orb--1" /><div className="orb orb--2" /><div className="orb orb--3" /></div>
    </div>
  );
}

export { LEVEL_CONFIG as WB_LEVELS };
