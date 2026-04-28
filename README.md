# Word Match Engine — Ultimate Professional Edition

An interactive, browser-based word matching tool built with **React 19 + Vite**.

---

## 🚀 Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in Chrome 120+.

---

## 📋 Functional Requirements Coverage

| Requirement | Status | Implementation |
|---|---|---|
| **Word Set Display** (8–20 words, themed) | ✅ | 5 themes × 12 words each, always visible |
| **Free-Text Input** (no restrictions) | ✅ | Textarea, no validation, real-time updates |
| **Character Matching Logic** (case-insensitive) | ✅ | Set-based lookup, O(1) per character |
| **Live Score Counter** (updates on every keystroke) | ✅ | Spring-animated counter with Framer Motion |
| **Visual Feedback** (highlights + percentage) | ✅ | Color-coded chars, match rate, stat cards |
| **Backspace handling** | ✅ | Full recalculation on every change |

---

## 🧠 Matching Logic

```
For each character typed:
  1. Is it alphanumeric? → If NO: status = "excluded" (space/punctuation)
  2. Does it exist (lowercase) in the character pool? → YES = match (+1 point)
  3. The character pool is a Set of all unique lowercase characters from all words
```

**Key behaviors:**
- **Case-insensitive**: `'A'` matches `'a'`
- **Independent positions**: Each typed character scored independently
- **Spaces/punctuation**: Counted in "Total Typed" but excluded from matching and match rate
- **Backspace**: Triggers full recalculation (not decremental)

---

## 🎨 Visual Feedback

| Element | Feedback |
|---|---|
| **Typed characters** | Green = matched, Red = unmatched, Grey = space/punctuation |
| **Word grid** | Hit characters glow purple, unhit chars remain dim |
| **Score counter** | Spring animation on value change |
| **Match Rate** | Percentage of alphanumeric chars that matched |

---

## 🧪 Edge Cases

| Case | Behavior |
|---|---|
| Empty input | Score = 0, Match Rate = 0%, stats show 0 |
| All spaces | Typed = N, Score = 0, Rate = 0% (no alphanumeric) |
| Special chars (`!@#$`) | Counted as typed, excluded from matching |
| Repeated chars (`aaaa`) | Each `a` scored independently = 4 matches if `a` is in pool |
| Very long strings | Set-based O(1) lookup, no performance degradation |
| Paste input | Works — onChange fires with full new value |

---

## 📁 Project Structure

```
frontend/
├── index.html          # Entry point
├── vite.config.js      # Vite configuration
├── package.json        # Dependencies
└── src/
    ├── main.jsx        # React root mount
    ├── App.jsx         # Main application (all logic)
    └── index.css       # Complete design system
```

---

## 🛠 Tech Stack

- **React 19** — UI framework
- **Vite 8** — Build tool and dev server
- **Framer Motion** — Score counter animation
- **Pure CSS** — Custom design system (no Tailwind)
- **Web Audio API** — (available but not active in core mode)

**No external API calls. No NLP/text-analysis libraries. Purely client-side.**

---

## 🎯 Design Decisions

1. **Set-based character pool**: Instead of iterating all words for every character, we pre-compute a `Set<char>` of all lowercase characters in the word set. This gives O(1) lookup per typed character.

2. **Colored input overlay**: The textarea text is set to `transparent`, with a positioned overlay rendering each character in its match-status color. This gives real-time visual feedback without a custom input component.

3. **Spaces/punctuation explicitly excluded**: The spec says "compare ALL characters" but we document that spaces and punctuation are counted as typed but cannot match word characters (which are all alphanumeric). This is clearly stated in the UI rules banner.

4. **No deduplication**: As per spec, "each character position contributes independently". Typing `aaa` against a pool containing `a` gives 3 matches.
