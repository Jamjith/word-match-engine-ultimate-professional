// Word Fusion — combine two words to make a new compound word
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LevelMap from './LevelMap.jsx';

const COMPOUNDS = [
  ['SUN','FLOWER','SUNFLOWER','🌻'],['RAIN','BOW','RAINBOW','🌈'],['COW','BOY','COWBOY','🤠'],
  ['FIRE','WORK','FIREWORK','🎆'],['SNOW','MAN','SNOWMAN','⛄'],['STAR','FISH','STARFISH','⭐'],
  ['FOOT','BALL','FOOTBALL','⚽'],['WATER','FALL','WATERFALL','💧'],['AIR','PORT','AIRPORT','✈️'],
  ['BOOK','MARK','BOOKMARK','📑'],['CUP','CAKE','CUPCAKE','🧁'],['PAN','CAKE','PANCAKE','🥞'],
  ['MOON','LIGHT','MOONLIGHT','🌕'],['SUN','RISE','SUNRISE','🌅'],['SUN','SET','SUNSET','🌇'],
  ['BACK','PACK','BACKPACK','🎒'],['TOOTH','BRUSH','TOOTHBRUSH','🪥'],['EYE','BROW','EYEBROW','👁️'],
  ['BUTTER','FLY','BUTTERFLY','🦋'],['DRAGON','FLY','DRAGONFLY','🪰'],['LADY','BUG','LADYBUG','🐞'],
  ['SEA','HORSE','SEAHORSE','🐴'],['GOLD','FISH','GOLDFISH','🐠'],['JELLY','FISH','JELLYFISH','🪼'],
  ['POP','CORN','POPCORN','🍿'],['STRAW','BERRY','STRAWBERRY','🍓'],['BLUE','BERRY','BLUEBERRY','🫐'],
  ['BLACK','BIRD','BLACKBIRD','🐦‍⬛'],['FIRE','PLACE','FIREPLACE','🔥'],['LIGHT','HOUSE','LIGHTHOUSE','🏠'],
  ['THUNDER','STORM','THUNDERSTORM','⛈️'],['SAND','CASTLE','SANDCASTLE','🏖️'],['SNOW','FLAKE','SNOWFLAKE','❄️'],
  ['EARTH','QUAKE','EARTHQUAKE','🌍'],['KEY','BOARD','KEYBOARD','⌨️'],['HEAD','PHONE','HEADPHONE','🎧'],
  ['RAIN','COAT','RAINCOAT','🧥'],['DOOR','BELL','DOORBELL','🔔'],['FIRE','TRUCK','FIRETRUCK','🚒'],
  ['BASE','BALL','BASEBALL','⚾'],['BASKET','BALL','BASKETBALL','🏀'],['SKATE','BOARD','SKATEBOARD','🛹'],
];

const LEVEL_CFG = [
  { pairs: 5, time: 120, label: 'Level 1' },
  { pairs: 7, time: 100, label: 'Level 2' },
  { pairs: 9, time: 85, label: 'Level 3' },
  { pairs: 12, time: 70, label: 'Level 4' },
  { pairs: 15, time: 55, label: 'Level 5' },
];

function shuffle(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; }

export default function WordFusion({ user, onLogout, onNavigate, dark, onToggleTheme, ThemeToggle }) {
  const storageKey = `wm_wf_progress_${user}`;
  const [level, setLevel] = useState(0);
  const [wfUnlocked, setWfUnlocked] = useState(() => parseInt(localStorage.getItem(storageKey) || '0'));
  const [showMap, setShowMap] = useState(true);
  const [puzzles, setPuzzles] = useState([]);
  const [wordPool, setWordPool] = useState([]);
  const [fused, setFused] = useState([]);
  const [selected, setSelected] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [active, setActive] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState('');
  const [hintsLeft, setHintsLeft] = useState(3);
  const timerRef = useRef(null);
  const cfg = LEVEL_CFG[level];

  const startGame = () => {
    const picks = shuffle(COMPOUNDS).slice(0, cfg.pairs);
    setPuzzles(picks);
    // Create word pool: all first and second words, shuffled
    const pool = shuffle(picks.flatMap(p => [p[0], p[1]])).map((w, i) => ({ id: i, word: w, used: false }));
    setWordPool(pool);
    setFused([]);
    setSelected([]);
    setScore(0);
    setTimeLeft(cfg.time);
    setActive(true);
    setFeedback('');
    setHint('');
    setHintsLeft(3);
    setShowMap(false);
  };

  useEffect(() => {
    if (!active) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); setActive(false); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [active]);

  // Win check
  useEffect(() => {
    if (active && fused.length === puzzles.length && puzzles.length > 0) {
      clearInterval(timerRef.current); setActive(false);
    }
  }, [fused, puzzles, active]);

  // Save score
  useEffect(() => {
    if (active || score === 0) return;
    if (fused.length >= Math.ceil(puzzles.length * 0.6) && level >= wfUnlocked) {
      const next = level + 1;
      setWfUnlocked(next);
      localStorage.setItem(storageKey, String(next));
    }
    const lb = JSON.parse(localStorage.getItem('wm_leaderboard') || '[]');
    lb.push({ user, score, moves: fused.length, time: cfg.time - timeLeft, date: new Date().toISOString(), game: 'Word Fusion' });
    lb.sort((a, b) => b.score - a.score);
    localStorage.setItem('wm_leaderboard', JSON.stringify(lb.slice(0, 50)));
  }, [active]);

  const selectWord = (item) => {
    if (!active || item.used) return;
    const next = [...selected, item];
    setSelected(next);
    setFeedback('');
    setHint('');

    if (next.length === 2) {
      const [a, b] = next;
      const combo1 = a.word + b.word;
      const combo2 = b.word + a.word;
      const match = puzzles.find(p => p[2] === combo1 || p[2] === combo2);
      if (match) {
        const pts = match[2].length * 5 + (level + 1) * 10;
        setScore(s => s + pts);
        setFused(f => [...f, { word: match[2], emoji: match[3], w1: match[0], w2: match[1] }]);
        setWordPool(p => p.map(w => (w.id === a.id || w.id === b.id) ? { ...w, used: true } : w));
        setFeedback(`${match[2]} ${match[3]} +${pts}pts!`);
      } else {
        setFeedback('No match — try another pair!');
      }
      setSelected([]);
    }
  };

  const useHint = () => {
    if (hintsLeft <= 0 || !active) return;
    const remaining = puzzles.filter(p => !fused.some(f => f.word === p[2]));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHint(`Try combining words that make "${pick[2]}" ${pick[3]}`);
    setHintsLeft(h => h - 1);
  };

  // Drag handlers
  const onDragStart = (e, item) => { e.dataTransfer.setData('wordId', String(item.id)); };
  const onDropOnWord = (e, target) => {
    e.preventDefault();
    const srcId = parseInt(e.dataTransfer.getData('wordId'));
    const src = wordPool.find(w => w.id === srcId);
    if (src && !src.used && !target.used && src.id !== target.id) {
      setSelected([]);
      const combo1 = src.word + target.word;
      const combo2 = target.word + src.word;
      const match = puzzles.find(p => p[2] === combo1 || p[2] === combo2);
      if (match) {
        const pts = match[2].length * 5 + (level + 1) * 10;
        setScore(s => s + pts);
        setFused(f => [...f, { word: match[2], emoji: match[3] }]);
        setWordPool(p => p.map(w => (w.id === src.id || w.id === target.id) ? { ...w, used: true } : w));
        setFeedback(`${match[2]} ${match[3]} +${pts}pts!`);
      } else {
        setFeedback('No match!');
      }
    }
  };

  const isSelected = (item) => selected.some(s => s.id === item.id);

  return (
    <div className="game-page">
      <header className="topbar glass">
        <div className="topbar__left">
          <button className="nav-icon" onClick={() => onNavigate('home')} title="Home">🏠</button>
          <span className="topbar__title">🔗 WORD FUSION</span>
        </div>
        <div className="topbar__right">
          <button className="nav-icon" onClick={() => onNavigate('wordmatch')} title="Word Match">⌨️</button>
          <button className="nav-icon" onClick={() => onNavigate('cardflip')} title="Card Flip">🃏</button>
          <button className="nav-icon" onClick={() => onNavigate('wordbuilder')} title="Word Builder">🔤</button>
          <button className="nav-icon" onClick={() => onNavigate('leaderboard')} title="Leaderboard">🏆</button>
          <span className="topbar__user">👤 {user}</span>
          {ThemeToggle && <ThemeToggle dark={dark} onToggle={onToggleTheme} />}
          <button className="btn btn--ghost btn--danger-text" onClick={onLogout}>Logout</button>
        </div>
      </header>

      {/* Level Map */}
      {showMap && !active ? (
        <LevelMap
          levels={LEVEL_CFG}
          currentLevel={level}
          unlockedLevel={wfUnlocked + 1}
          onSelect={(i) => { setLevel(i); }}
          gameTitle="WORD FUSION"
          gameIcon="🔗"
        />
      ) : null}
      {showMap && !active && (
        <div style={{textAlign:'center',padding:'0 24px'}}>
          <button className="btn btn--primary" onClick={startGame}>▶ Start {cfg.label}</button>
        </div>
      )}
      {!showMap && !active && (
        <div className="level-bar">
          <button className="btn btn--outline btn--sm" onClick={() => setShowMap(true)}>🗺️ Level Map</button>
          <button className="btn btn--primary" onClick={startGame}>▶ Restart</button>
        </div>
      )}

      {active && (
        <>
          <div className="wb-stats">
            <div className="stat glass"><span className="stat__label">Score</span><span className="stat__value">{score}</span></div>
            <div className="stat glass"><span className="stat__label">Fused</span><span className="stat__value">{fused.length}/{puzzles.length}</span></div>
            <div className="timer">
              <div className="timer__bar" style={{ width: `${(timeLeft / cfg.time) * 100}%`, background: timeLeft <= 15 ? 'var(--danger)' : undefined }} />
              <span className="timer__text">{timeLeft}s</span>
            </div>
            <button className="btn btn--outline btn--sm" onClick={useHint} disabled={hintsLeft <= 0}>
              💡 Hint ({hintsLeft})
            </button>
          </div>

          {hint && <div className="wf-hint glass">{hint}</div>}

          <p className="wf-instruction">Click or drag two words together to fuse them into a compound word!</p>

          {/* Word pool */}
          <div className="wf-pool">
            {wordPool.map(item => (
              <motion.button
                key={item.id}
                className={`wf-word ${item.used ? 'wf-word--used' : ''} ${isSelected(item) ? 'wf-word--selected' : ''}`}
                onClick={() => selectWord(item)}
                draggable={!item.used}
                onDragStart={e => onDragStart(e, item)}
                onDragOver={e => e.preventDefault()}
                onDrop={e => onDropOnWord(e, item)}
                whileHover={!item.used ? { scale: 1.08, y: -3 } : {}}
                whileTap={!item.used ? { scale: 0.95 } : {}}
                layout
              >
                {item.word}
              </motion.button>
            ))}
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div className={`wf-feedback ${feedback.includes('+') ? 'wf-feedback--ok' : 'wf-feedback--err'}`}
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Fused words list */}
      {fused.length > 0 && (
        <div className="wb-found">
          <h3 className="wb-found__title">Fused Words</h3>
          <div className="wb-found__list">
            {fused.map((f, i) => (
              <motion.div key={i} className="wb-found__item glass" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                <span className="wb-found__emoji">{f.emoji}</span>
                <span className="wb-found__word">{f.word}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Game over */}
      {!active && fused.length > 0 && (
        <motion.div className="wb-gameover glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2>{fused.length === puzzles.length ? '🎉 All Words Fused!' : '⏰ Time\'s Up!'}</h2>
          <p>Score: <strong>{score}</strong> — {fused.length} words fused</p>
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
