// leaderboard component
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Leaderboard({ user, onBack, onLogout }) {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const lb = JSON.parse(localStorage.getItem('wm_leaderboard') || '[]');
    setEntries(lb);
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="leaderboard-page">
      <header className="topbar glass">
        <div className="topbar__left">
          <button className="nav-icon" onClick={onBack} title="Home">🏠</button>
          <span className="topbar__title">🏆 LEADERBOARD</span>
        </div>
        <div className="topbar__right">
          <span className="topbar__user">👤 {user}</span>
          <button className="btn btn--ghost btn--danger-text" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <motion.div
        className="lb-container glass"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {entries.length === 0 ? (
          <p className="lb-empty">No scores yet. Play a game first!</p>
        ) : (
          <table className="lb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Game</th>
                <th>Score</th>
                <th>Moves</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <motion.tr
                  key={i}
                  className={e.user === user ? 'lb-row--you' : ''}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <td>{medals[i] || i + 1}</td>
                  <td>{e.user}{e.user === user && <span className="lb-you">YOU</span>}</td>
                  <td><span className={`lb-game-badge ${e.game === 'Card Flip' ? 'lb-game-badge--flip' : e.game === 'Word Builder' ? 'lb-game-badge--build' : e.game === 'Word Fusion' ? 'lb-game-badge--fusion' : e.game === 'Word Scramble' ? 'lb-game-badge--scramble' : 'lb-game-badge--word'}`}>{e.game || 'Word Match'}</span></td>
                  <td className="lb-score">{e.score}</td>
                  <td>{e.moves}</td>
                  <td>{new Date(e.date).toLocaleDateString()}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>

      <div className="bg-orbs">
        <div className="orb orb--1" />
        <div className="orb orb--2" />
        <div className="orb orb--3" />
      </div>
    </div>
  );
}