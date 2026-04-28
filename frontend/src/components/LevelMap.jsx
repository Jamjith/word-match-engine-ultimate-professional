// LevelMap — Candy Crush style winding path level selector
import React from 'react';
import { motion } from 'framer-motion';

const LEVEL_COLORS = ['#10b981','#06b6d4','#8b5cf6','#f59e0b','#ef4444'];
const LEVEL_ICONS = ['🌱','⚡','🔥','💎','👑'];

export default function LevelMap({ levels, currentLevel, unlockedLevel, onSelect, gameTitle, gameIcon }) {
  // unlockedLevel = highest level the player has beaten + 1 (can play)
  // currentLevel = currently selected level

  return (
    <div className="lm-container">
      <h2 className="lm-title">{gameIcon} {gameTitle}</h2>
      <p className="lm-subtitle">Choose your level</p>

      <div className="lm-path">
        {/* Path connector line */}
        <div className="lm-line" />

        {levels.map((lv, i) => {
          const unlocked = i <= unlockedLevel;
          const completed = i < unlockedLevel;
          const active = i === currentLevel;
          const side = i % 3 === 0 ? 'left' : i % 3 === 1 ? 'center' : 'right';

          return (
            <motion.div
              key={i}
              className={`lm-node-wrap lm-node-wrap--${side}`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
            >
              {/* Connector dots between nodes */}
              {i > 0 && (
                <div className={`lm-connector ${completed ? 'lm-connector--done' : ''}`}>
                  <span className="lm-dot" />
                  <span className="lm-dot" />
                  <span className="lm-dot" />
                </div>
              )}

              <button
                className={`lm-node ${unlocked ? 'lm-node--unlocked' : 'lm-node--locked'} ${active ? 'lm-node--active' : ''} ${completed ? 'lm-node--completed' : ''}`}
                onClick={() => unlocked && onSelect(i)}
                disabled={!unlocked}
                style={unlocked ? { '--node-color': LEVEL_COLORS[i] || LEVEL_COLORS[4] } : {}}
              >
                <span className="lm-node__number">{completed ? '✓' : i + 1}</span>
                <span className="lm-node__icon">{LEVEL_ICONS[i] || '⭐'}</span>
                {active && <span className="lm-node__pulse" />}
              </button>

              <span className={`lm-node__label ${unlocked ? '' : 'lm-node__label--locked'}`}>
                {lv.label || `Level ${i + 1}`}
              </span>

              {completed && (
                <div className="lm-stars">
                  <span>⭐</span><span>⭐</span><span>⭐</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
