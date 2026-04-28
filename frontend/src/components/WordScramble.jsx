// Word Scramble — unscramble letters to form the correct word
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import LevelMap from './LevelMap.jsx';
import { SFX } from '../sounds.js';

const WORDS = [
  {w:'CAT',e:'🐱'},{w:'DOG',e:'🐕'},{w:'SUN',e:'☀️'},{w:'BEE',e:'🐝'},{w:'OWL',e:'🦉'},
  {w:'FOX',e:'🦊'},{w:'PIG',e:'🐷'},{w:'CUP',e:'☕'},{w:'KEY',e:'🔑'},{w:'HAT',e:'🎩'},
  {w:'STAR',e:'⭐'},{w:'FIRE',e:'🔥'},{w:'MOON',e:'🌙'},{w:'TREE',e:'🌳'},{w:'FISH',e:'🐟'},
  {w:'FROG',e:'🐸'},{w:'KITE',e:'🪁'},{w:'CAKE',e:'🎂'},{w:'BIRD',e:'🐦'},{w:'WOLF',e:'🐺'},
  {w:'BEAR',e:'🐻'},{w:'DUCK',e:'🦆'},{w:'CRAB',e:'🦀'},{w:'DRUM',e:'🥁'},{w:'GIFT',e:'🎁'},
  {w:'APPLE',e:'🍎'},{w:'GRAPE',e:'🍇'},{w:'LEMON',e:'🍋'},{w:'PEACH',e:'🍑'},{w:'MANGO',e:'🥭'},
  {w:'TIGER',e:'🐯'},{w:'EAGLE',e:'🦅'},{w:'SNAKE',e:'🐍'},{w:'PANDA',e:'🐼'},{w:'HORSE',e:'🐴'},
  {w:'CROWN',e:'👑'},{w:'HEART',e:'❤️'},{w:'MAGIC',e:'✨'},{w:'GHOST',e:'👻'},{w:'ROBOT',e:'🤖'},
  {w:'BANANA',e:'🍌'},{w:'CHERRY',e:'🍒'},{w:'TURTLE',e:'🐢'},{w:'RABBIT',e:'🐇'},{w:'FLOWER',e:'🌸'},
  {w:'ROCKET',e:'🚀'},{w:'DRAGON',e:'🐉'},{w:'MONKEY',e:'🐒'},{w:'CASTLE',e:'🏰'},{w:'TROPHY',e:'🏆'},
  {w:'RAINBOW',e:'🌈'},{w:'BUTTERFLY',e:'🦋'},{w:'ELEPHANT',e:'🐘'},{w:'DINOSAUR',e:'🦕'},{w:'FIREWORK',e:'🎆'},
];

const LEVELS = [
  { words: 6, time: 90, maxLen: 4, label: 'Level 1' },
  { words: 8, time: 80, maxLen: 5, label: 'Level 2' },
  { words: 10, time: 70, maxLen: 6, label: 'Level 3' },
  { words: 12, time: 60, maxLen: 7, label: 'Level 4' },
  { words: 14, time: 50, maxLen: 9, label: 'Level 5' },
];

function shuffle(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; }

function scramble(word) {
  let s = shuffle(word.split('')).join('');
  while (s === word && word.length > 1) s = shuffle(word.split('')).join('');
  return s;
}

export default function WordScramble({ user, onLogout, onNavigate, dark, onToggleTheme, ThemeToggle }) {
  const storageKey = `wm_ws_progress_${user}`;
  const [level, setLevel] = useState(0);
  const [unlocked, setUnlocked] = useState(() => parseInt(localStorage.getItem(storageKey) || '0'));
  const [showMap, setShowMap] = useState(true);
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [scrambled, setScrambled] = useState('');
  const [guess, setGuess] = useState('');
  const [solved, setSolved] = useState([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [active, setActive] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState('');
  const [hintsLeft, setHintsLeft] = useState(3);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const cfg = LEVELS[level];

  const startGame = () => {
    const pool = WORDS.filter(w => w.w.length <= cfg.maxLen);
    const picks = shuffle(pool).slice(0, cfg.words);
    setQueue(picks);
    const first = picks[0];
    setCurrent(first);
    setScrambled(scramble(first.w));
    setGuess('');
    setSolved([]);
    setScore(0);
    setCombo(0);
    setTimeLeft(cfg.time);
    setActive(true);
    setFeedback('');
    setHint('');
    setHintsLeft(3);
    setShowMap(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  useEffect(() => {
    if (!active) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 10 && t > 0) SFX.tick();
        if (t <= 1) { clearInterval(timerRef.current); setActive(false); SFX.lose(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [active]);

  // Save on end
  useEffect(() => {
    if (active || score === 0) return;
    if (solved.length >= Math.ceil(queue.length * 0.6) && level >= unlocked) {
      const next = level + 1;
      setUnlocked(next);
      localStorage.setItem(storageKey, String(next));
      SFX.levelUp();
    }
    const lb = JSON.parse(localStorage.getItem('wm_leaderboard') || '[]');
    lb.push({ user, score, moves: solved.length, time: cfg.time - timeLeft, date: new Date().toISOString(), game: 'Word Scramble' });
    lb.sort((a, b) => b.score - a.score);
    localStorage.setItem('wm_leaderboard', JSON.stringify(lb.slice(0, 50)));
  }, [active]);

  const nextWord = () => {
    const idx = queue.indexOf(current);
    if (idx < queue.length - 1) {
      const nxt = queue[idx + 1];
      setCurrent(nxt);
      setScrambled(scramble(nxt.w));
      setGuess('');
      setHint('');
    } else {
      clearInterval(timerRef.current);
      setActive(false);
      SFX.win();
    }
  };

  const submit = (e) => {
    e?.preventDefault();
    if (!active || !guess.trim()) return;
    SFX.click();
    if (guess.toUpperCase() === current.w) {
      const newCombo = combo + 1;
      const multiplier = Math.min(newCombo, 5);
      const pts = current.w.length * 10 * multiplier;
      setScore(s => s + pts);
      setCombo(newCombo);
      setSolved(s => [...s, { ...current, pts }]);
      setFeedback(`✓ ${current.w} ${current.e} +${pts}pts (${multiplier}x combo!)`);
      if (newCombo >= 3) SFX.combo(newCombo); else SFX.match();
      nextWord();
    } else {
      setCombo(0);
      setFeedback('✕ Wrong! Try again...');
      SFX.wrong();
      setGuess('');
    }
    inputRef.current?.focus();
  };

  const skip = () => {
    if (!active) return;
    setCombo(0);
    setFeedback(`Skipped: ${current.w} ${current.e}`);
    SFX.wrong();
    nextWord();
  };

  const useHint = () => {
    if (hintsLeft <= 0 || !active) return;
    SFX.hint();
    const revealed = current.w.slice(0, Math.ceil(current.w.length / 2));
    setHint(`Starts with: ${revealed}...  ${current.e}`);
    setHintsLeft(h => h - 1);
  };

  return (
    <div className="game-page">
      <header className="topbar glass">
        <div className="topbar__left">
          <button className="nav-icon" onClick={() => onNavigate('home')} title="Home">🏠</button>
          <span className="topbar__title">🧩 WORD SCRAMBLE</span>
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

      {showMap && !active ? (
        <>
          <LevelMap levels={LEVELS} currentLevel={level} unlockedLevel={unlocked + 1}
            onSelect={(i) => setLevel(i)} gameTitle="WORD SCRAMBLE" gameIcon="🧩" />
          <div style={{textAlign:'center',padding:'0 24px'}}>
            <button className="btn btn--primary" onClick={startGame}>▶ Start {cfg.label}</button>
          </div>
        </>
      ) : !active && solved.length > 0 ? (
        <motion.div className="wb-gameover glass" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
          <h2>{solved.length === queue.length ? '🎉 All Solved!' : '⏰ Time\'s Up!'}</h2>
          <p>Score: <strong>{score}</strong> — {solved.length}/{queue.length} words</p>
          <div className="overlay__actions">
            <button className="btn btn--primary" onClick={startGame}>Play Again</button>
            <button className="btn btn--outline" onClick={() => setShowMap(true)}>🗺️ Level Map</button>
            <button className="btn btn--ghost" onClick={() => onNavigate('leaderboard')}>Leaderboard</button>
          </div>
        </motion.div>
      ) : !active ? (
        <div className="level-bar">
          <button className="btn btn--outline btn--sm" onClick={() => setShowMap(true)}>🗺️ Level Map</button>
        </div>
      ) : null}

      {active && current && (
        <>
          <div className="wb-stats">
            <div className="stat glass"><span className="stat__label">Score</span><span className="stat__value">{score}</span></div>
            <div className="stat glass"><span className="stat__label">Solved</span><span className="stat__value">{solved.length}/{queue.length}</span></div>
            {combo >= 2 && <div className="stat glass ws-combo"><span className="stat__label">Combo</span><span className="stat__value">{combo}x 🔥</span></div>}
            <div className="timer">
              <div className="timer__bar" style={{width:`${(timeLeft/cfg.time)*100}%`, background: timeLeft<=15?'var(--danger)':undefined}}/>
              <span className="timer__text">{timeLeft}s</span>
            </div>
            <button className="btn btn--outline btn--sm" onClick={useHint} disabled={hintsLeft<=0}>💡 Hint ({hintsLeft})</button>
          </div>

          {hint && <div className="wf-hint glass" style={{margin:'0 24px'}}>{hint}</div>}

          {/* Scrambled word display */}
          <div className="ws-scramble">
            {scrambled.split('').map((ch, i) => (
              <motion.span key={`${ch}-${i}`} className="ws-letter"
                initial={{rotate: Math.random()*30-15, scale:0}}
                animate={{rotate:0, scale:1}}
                transition={{delay: i*0.05, type:'spring'}}>
                {ch}
              </motion.span>
            ))}
          </div>

          {/* Input */}
          <form className="ws-input-row" onSubmit={submit}>
            <input ref={inputRef} className="ws-input" value={guess} onChange={e => setGuess(e.target.value.toUpperCase())}
              placeholder="Type your answer..." autoFocus maxLength={current.w.length + 2} />
            <button type="submit" className="btn btn--primary">✓ Submit</button>
            <button type="button" className="btn btn--outline" onClick={skip}>⏭ Skip</button>
          </form>

          {feedback && (
            <motion.div className={`wf-feedback ${feedback.startsWith('✓') ? 'wf-feedback--ok' : 'wf-feedback--err'}`}
              key={feedback} initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}>
              {feedback}
            </motion.div>
          )}
        </>
      )}

      {/* Solved words */}
      {solved.length > 0 && (
        <div className="wb-found">
          <h3 className="wb-found__title">Solved Words</h3>
          <div className="wb-found__list">
            {solved.map((s, i) => (
              <motion.div key={i} className="wb-found__item glass" initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}}>
                <span className="wb-found__emoji">{s.e}</span>
                <span className="wb-found__word">{s.w}</span>
                <span className="ws-pts">+{s.pts}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-orbs"><div className="orb orb--1"/><div className="orb orb--2"/><div className="orb orb--3"/></div>
    </div>
  );
}
