import { useState, useReducer, useRef, useCallback } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500&display=swap');

  :root {
    --obsidian: #0a0a0f;
    --surface: #12121a;
    --glass: rgba(255,255,255,0.04);
    --glass-border: rgba(255,255,255,0.08);
    --gold: #c9a84c;
    --gold-light: #e8c96a;
    --gold-dim: rgba(201,168,76,0.15);
    --amber: #f59e0b;
    --text-primary: #f0ede8;
    --text-secondary: rgba(240,237,232,0.5);
    --text-dim: rgba(240,237,232,0.25);
    --danger: #ef4444;
    --success: #10b981;
    --radius: 20px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--obsidian);
    color: var(--text-primary);
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .app-bg {
    position: fixed; inset: 0; z-index: 0;
    background:
      radial-gradient(ellipse 60% 50% at 20% 10%, rgba(201,168,76,0.06) 0%, transparent 60%),
      radial-gradient(ellipse 50% 40% at 80% 80%, rgba(139,92,246,0.04) 0%, transparent 60%),
      var(--obsidian);
  }

  .glass-panel {
    background: var(--glass);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius);
    backdrop-filter: blur(20px);
  }

  .gold-text { color: var(--gold); }
  .gold-border { border-color: var(--gold) !important; }

  /* ─── DICE FACE ─── */
  .dice-face {
    width: 100px; height: 100px;
    background: linear-gradient(145deg, #1e1e2e, #12121a);
    border: 1px solid var(--glass-border);
    border-radius: 20px;
    display: grid;
    place-items: center;
    position: relative;
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,0.06),
      0 20px 60px rgba(0,0,0,0.6);
    cursor: pointer;
    user-select: none;
  }
  .dice-face-lg {
    width: 140px; height: 140px;
    border-radius: 28px;
  }

  .dot {
    position: absolute;
    width: 14px; height: 14px;
    background: var(--gold);
    border-radius: 50%;
    box-shadow: 0 0 8px rgba(201,168,76,0.6);
  }
  .dot-sm { width: 10px; height: 10px; }

  /* dot positions for 6-face */
  .d-tl { top: 18px; left: 18px; }
  .d-tr { top: 18px; right: 18px; }
  .d-ml { top: 50%; left: 18px; transform: translateY(-50%); }
  .d-mr { top: 50%; right: 18px; transform: translateY(-50%); }
  .d-bl { bottom: 18px; left: 18px; }
  .d-br { bottom: 18px; right: 18px; }
  .d-center { top: 50%; left: 50%; transform: translate(-50%,-50%); }
  .d-tc { top: 18px; left: 50%; transform: translateX(-50%); }
  .d-bc { bottom: 18px; left: 50%; transform: translateX(-50%); }

  /* ─── INPUT ─── */
  .rtd-input {
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    color: var(--text-primary);
    font-family: 'DM Mono', monospace;
    font-size: 15px;
    padding: 12px 16px;
    width: 100%;
    outline: none;
    transition: border-color 0.2s;
  }
  .rtd-input:focus { border-color: var(--gold); }
  .rtd-input::placeholder { color: var(--text-dim); }

  /* ─── TOGGLE ─── */
  .toggle-track {
    width: 48px; height: 26px;
    border-radius: 13px;
    border: 1px solid var(--glass-border);
    background: rgba(255,255,255,0.06);
    position: relative; cursor: pointer;
    transition: background 0.25s, border-color 0.25s;
  }
  .toggle-track.on { background: var(--gold-dim); border-color: var(--gold); }
  .toggle-thumb {
    position: absolute; top: 3px; left: 3px;
    width: 18px; height: 18px; border-radius: 50%;
    background: var(--text-secondary);
    transition: transform 0.25s cubic-bezier(.34,1.56,.64,1), background 0.25s;
  }
  .toggle-track.on .toggle-thumb { transform: translateX(22px); background: var(--gold); }

  /* ─── BUTTON ─── */
  .btn-gold {
    background: linear-gradient(135deg, var(--gold), #a8832a);
    border: none; border-radius: 14px;
    color: #0a0a0f; font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 500;
    padding: 14px 28px; cursor: pointer;
    letter-spacing: 0.04em;
    transition: opacity 0.2s, transform 0.15s;
  }
  .btn-gold:hover { opacity: 0.9; transform: translateY(-1px); }
  .btn-gold:active { transform: translateY(0) scale(0.98); }
  .btn-ghost {
    background: var(--glass);
    border: 1px solid var(--glass-border);
    border-radius: 14px;
    color: var(--text-secondary);
    font-family: 'DM Sans', sans-serif;
    font-size: 13px; padding: 10px 20px; cursor: pointer;
    transition: all 0.2s;
  }
  .btn-ghost:hover { border-color: var(--gold); color: var(--gold); }

  /* ─── NAV ─── */
  .nav-tab {
    flex: 1; padding: 10px 0;
    text-align: center; cursor: pointer;
    font-size: 12px; font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--text-dim);
    border-radius: 12px;
    transition: all 0.2s;
    position: relative; z-index: 1;
  }
  .nav-tab.active { color: var(--gold); }

  /* ─── BADGE ─── */
  .badge {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 11px; padding: 3px 8px;
    border-radius: 6px;
    background: var(--gold-dim);
    color: var(--gold);
    border: 1px solid rgba(201,168,76,0.2);
  }

  /* ─── RESULT CARD ─── */
  .result-card {
    background: linear-gradient(135deg, rgba(201,168,76,0.08), rgba(201,168,76,0.02));
    border: 1px solid rgba(201,168,76,0.2);
    border-radius: 16px;
    padding: 20px 24px;
  }

  /* ─── HISTORY ─── */
  .history-chip {
    font-family: 'DM Mono', monospace;
    font-size: 12px; padding: 4px 10px;
    border-radius: 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--glass-border);
    color: var(--text-dim);
  }
  .history-chip.used { color: var(--text-secondary); }

  /* ─── QUESTION CARD ─── */
  .question-card {
    background: var(--glass);
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    padding: 0 0 1px 0;
    overflow: hidden;
  }
  .question-number {
    font-family: 'Playfair Display', serif;
    font-size: 64px; line-height: 1;
    color: rgba(201,168,76,0.08);
    position: absolute; top: 8px; right: 16px;
  }
  .scrollarea { max-height: 180px; overflow-y: auto; }
  .scrollarea::-webkit-scrollbar { width: 3px; }
  .scrollarea::-webkit-scrollbar-track { background: transparent; }
  .scrollarea::-webkit-scrollbar-thumb { background: var(--glass-border); border-radius: 4px; }

  /* ─── GAME CARD ─── */
  .game-card {
    background: var(--glass);
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    padding: 20px;
    cursor: pointer;
    transition: border-color 0.2s, transform 0.2s;
  }
  .game-card:hover { border-color: rgba(201,168,76,0.3); transform: translateY(-2px); }
  .game-card.selected { border-color: var(--gold); background: var(--gold-dim); }
`;

// ─── DICE DOTS RENDERER ────────────────────────────────────────────────────────
const DOTS = {
  1: [{ cls: "d-center" }],
  2: [{ cls: "d-tl" }, { cls: "d-br" }],
  3: [{ cls: "d-tl" }, { cls: "d-center" }, { cls: "d-br" }],
  4: [{ cls: "d-tl" }, { cls: "d-tr" }, { cls: "d-bl" }, { cls: "d-br" }],
  5: [{ cls: "d-tl" }, { cls: "d-tr" }, { cls: "d-center" }, { cls: "d-bl" }, { cls: "d-br" }],
  6: [{ cls: "d-tl" }, { cls: "d-tr" }, { cls: "d-ml" }, { cls: "d-mr" }, { cls: "d-bl" }, { cls: "d-br" }],
};

function DiceFace({ value = 1, size = "normal", className = "" }) {
  const dots = DOTS[value] || DOTS[1];
  return (
    <div className={`dice-face ${size === "lg" ? "dice-face-lg" : ""} ${className}`}>
      {dots.map((d, i) => (
        <span key={i} className={`dot ${size === "lg" ? "" : "dot-sm"} ${d.cls}`} />
      ))}
    </div>
  );
}

// ─── ANIMATED DICE ─────────────────────────────────────────────────────────────
function AnimatedDice({ value, onRoll, rolling, size = "normal" }) {
  return (
    <motion.div
      onClick={onRoll}
      animate={rolling ? {
        rotateX: [0, 180, 360, 540, 720],
        rotateY: [0, 90, 270, 450, 540],
        rotateZ: [0, -45, 90, -90, 0],
        scale: [1, 1.15, 0.9, 1.1, 1],
      } : { rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 }}
      transition={rolling ? {
        duration: 0.7,
        ease: [0.23, 1, 0.32, 1],
      } : { duration: 0.15 }}
      style={{ display: "inline-block", cursor: "pointer", transformStyle: "preserve-3d" }}
    >
      <DiceFace value={value} size={size} />
    </motion.div>
  );
}

// ─── TOGGLE ───────────────────────────────────────────────────────────────────
function Toggle({ on, onToggle, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div className={`toggle-track ${on ? "on" : ""}`} onClick={onToggle}>
        <div className="toggle-thumb" />
      </div>
      {label && <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{label}</span>}
    </div>
  );
}

// ─── LAB/EXAM MODE ────────────────────────────────────────────────────────────
const examInitial = {
  numPrograms: "",
  numStudents: "",
  allowRepeats: false,
  assignedPairs: [],   // [{student, program}]
  usedPrograms: new Set(),
  rolling: false,
  diceValue: 1,
  error: null,
  done: false,
};

function examReducer(state, action) {
  switch (action.type) {
    case "SET_PROGRAMS":
      return { ...state, numPrograms: action.value, error: null };
    case "SET_STUDENTS":
      return { ...state, numStudents: action.value, error: null };
    case "TOGGLE_REPEATS":
      return { ...state, allowRepeats: !state.allowRepeats };
    case "ROLL_START":
      return { ...state, rolling: true, error: null };
    case "ROLL_END": {
      const { program, student, diceValue } = action;
      const newUsed = new Set(state.usedPrograms).add(program);
      const newPairs = [...state.assignedPairs, { student, program }];
      const totalStudents = parseInt(state.numStudents, 10);
      return {
        ...state, rolling: false, diceValue,
        assignedPairs: newPairs,
        usedPrograms: newUsed,
        done: newPairs.length >= totalStudents,
      };
    }
    case "SET_ERROR":
      return { ...state, rolling: false, error: action.message };
    case "RESET":
      return { ...examInitial };
    default:
      return state;
  }
}

function getRandomProgram(numPrograms, usedPrograms, allowRepeats) {
  const total = parseInt(numPrograms, 10);
  if (!allowRepeats && usedPrograms.size >= total) return null; // exhausted

  if (allowRepeats) {
    return Math.floor(Math.random() * total) + 1;
  }
  const remaining = [];
  for (let i = 1; i <= total; i++) {
    if (!usedPrograms.has(i)) remaining.push(i);
  }
  if (remaining.length === 0) return null;
  return remaining[Math.floor(Math.random() * remaining.length)];
}

function ExamMode() {
  const [state, dispatch] = useReducer(examReducer, examInitial);
  const rollTimeout = useRef(null);

  const currentStudentIndex = state.assignedPairs.length;
  const totalStudents = parseInt(state.numStudents, 10) || 0;
  const totalPrograms = parseInt(state.numPrograms, 10) || 0;

  const validate = () => {
    if (!state.numPrograms || totalPrograms < 1)
      return "Enter a valid number of programs.";
    if (!state.numStudents || totalStudents < 1)
      return "Enter a valid number of students.";
    if (!state.allowRepeats && totalPrograms < totalStudents)
      return `Not enough programs (${totalPrograms}) for ${totalStudents} students without repeats. Enable repeats or increase programs.`;
    return null;
  };

  const handleRoll = useCallback(() => {
    if (state.rolling || state.done) return;
    const err = validate();
    if (err) { dispatch({ type: "SET_ERROR", message: err }); return; }

    dispatch({ type: "ROLL_START" });

    // Animate dice for 700ms then resolve
    clearTimeout(rollTimeout.current);
    rollTimeout.current = setTimeout(() => {
      const program = getRandomProgram(totalPrograms, state.usedPrograms, state.allowRepeats);
      if (program === null) {
        dispatch({ type: "SET_ERROR", message: "All programs assigned! Enable repeats or reset." });
        return;
      }
      // dice face = program number (mod 6, 1-indexed)
      const diceValue = ((program - 1) % 6) + 1;
      dispatch({
        type: "ROLL_END",
        program,
        student: currentStudentIndex + 1,
        diceValue,
      });
    }, 750);
  }, [state, totalPrograms, totalStudents, currentStudentIndex]);

  const progressPct = totalStudents > 0
    ? Math.round((state.assignedPairs.length / totalStudents) * 100)
    : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Config Panel ── */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 4 }}>
              Lab / Exam Mode
            </p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400 }}>
              Program Allocator
            </h2>
          </div>
          <span className="badge">UTILITY</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              No. of Programs
            </label>
            <input
              className="rtd-input"
              type="number" min="1" max="100"
              placeholder="e.g. 12"
              value={state.numPrograms}
              onChange={e => dispatch({ type: "SET_PROGRAMS", value: e.target.value })}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              No. of Students
            </label>
            <input
              className="rtd-input"
              type="number" min="1" max="200"
              placeholder="e.g. 30"
              value={state.numStudents}
              onChange={e => dispatch({ type: "SET_STUDENTS", value: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Toggle
            on={state.allowRepeats}
            onToggle={() => dispatch({ type: "TOGGLE_REPEATS" })}
            label={state.allowRepeats ? "Repeats allowed" : "No repeats"}
          />
          <button className="btn-ghost" onClick={() => dispatch({ type: "RESET" })}>
            Reset
          </button>
        </div>
      </div>

      {/* ── Error ── */}
      <AnimatePresence>
        {state.error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "12px 16px", fontSize: 13, color: "#f87171" }}
          >
            {state.error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Roll Zone ── */}
      <div className="glass-panel" style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>

        {!state.done ? (
          <>
            <p style={{ fontSize: 12, color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              {totalStudents > 0
                ? `Student ${Math.min(currentStudentIndex + 1, totalStudents)} of ${totalStudents}`
                : "Configure above to begin"}
            </p>

            <AnimatedDice
              value={state.diceValue}
              rolling={state.rolling}
              onRoll={handleRoll}
              size="lg"
            />

            {/* Progress bar */}
            {totalStudents > 0 && (
              <div style={{ width: "100%" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 11, color: "var(--text-dim)" }}>
                  <span>Progress</span>
                  <span>{state.assignedPairs.length}/{totalStudents}</span>
                </div>
                <div style={{ height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <motion.div
                    style={{ height: "100%", background: "var(--gold)", borderRadius: 2 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            )}

            {/* Latest result */}
            <AnimatePresence>
              {state.assignedPairs.length > 0 && !state.rolling && (
                <motion.div
                  key={state.assignedPairs.length}
                  className="result-card"
                  style={{ width: "100%", textAlign: "center" }}
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                >
                  <p style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>
                    Student {state.assignedPairs[state.assignedPairs.length - 1].student}
                  </p>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "var(--gold-light)" }}>
                    Program #{state.assignedPairs[state.assignedPairs.length - 1].program}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <button className="btn-gold" onClick={handleRoll} disabled={state.rolling} style={{ minWidth: 160 }}>
              {state.rolling ? "Rolling…" : "Tap to Roll"}
            </button>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}
          >
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", display: "grid", placeItems: "center", fontSize: 28 }}>
              ✓
            </div>
            <div>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 22 }}>All Done!</p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                {totalStudents} students assigned
              </p>
            </div>
            <button className="btn-gold" onClick={() => dispatch({ type: "RESET" })}>
              New Session
            </button>
          </motion.div>
        )}
      </div>

      {/* ── Assignment Log ── */}
      {state.assignedPairs.length > 0 && (
        <div className="glass-panel" style={{ padding: 20 }}>
          <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 12 }}>
            Assignment Log
          </p>
          <div className="scrollarea" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {state.assignedPairs.map((pair, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 12, padding: "6px 12px",
                  borderRadius: 8,
                  background: "rgba(201,168,76,0.06)",
                  border: "1px solid rgba(201,168,76,0.15)",
                  color: "var(--text-secondary)",
                }}
              >
                <span style={{ color: "var(--text-dim)" }}>S{pair.student}</span>
                <span style={{ color: "var(--gold)", margin: "0 4px" }}>→</span>
                P{pair.program}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── VIVA MODE ────────────────────────────────────────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function VivaMode() {
  const [inputText, setInputText] = useState("");
  const [questions, setQuestions] = useState([]);
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [rolling, setRolling] = useState(false);
  const [diceValue, setDiceValue] = useState(1);
  const rollRef = useRef(null);

  const addQuestions = () => {
    const lines = inputText
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    setQuestions(prev => [...prev, ...lines]);
    setInputText("");
  };

  const handleRoll = () => {
    if (rolling || questions.length === 0) return;
    setRolling(true);

    clearTimeout(rollRef.current);
    rollRef.current = setTimeout(() => {
      let activeQueue = queue;
      // Reshuffle when queue exhausted
      if (activeQueue.length === 0) {
        activeQueue = shuffleArray(questions);
      }
      const [next, ...rest] = activeQueue;
      setQueue(rest);
      setCurrent(next);
      setHistory(h => [next, ...h].slice(0, 20));
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      setRolling(false);
    }, 750);
  };

  const clearAll = () => {
    setQuestions([]); setQueue([]); setCurrent(null);
    setHistory([]); setDiceValue(1);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 4 }}>
              Viva Mode
            </p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400 }}>
              Question Shuffler
            </h2>
          </div>
          <span className="badge">{questions.length} Qs</span>
        </div>

        <textarea
          className="rtd-input"
          rows={3}
          placeholder={"Enter questions (one per line):\nWhat is polymorphism?\nExplain TCP/IP..."}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          style={{ resize: "none", fontFamily: "'DM Mono', monospace", fontSize: 13, lineHeight: 1.6 }}
        />
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button className="btn-gold" onClick={addQuestions} style={{ flex: 1 }}>
            Add Questions
          </button>
          {questions.length > 0 && (
            <button className="btn-ghost" onClick={clearAll}>Clear All</button>
          )}
        </div>
      </div>

      {/* Question list preview */}
      {questions.length > 0 && (
        <div className="glass-panel" style={{ padding: 20 }}>
          <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 10 }}>
            Question Bank ({questions.length})
          </p>
          <div className="scrollarea" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {questions.map((q, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: "1px solid var(--glass-border)" }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--gold)", minWidth: 24 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{q}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roll zone */}
      <div className="glass-panel" style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        {questions.length === 0 ? (
          <p style={{ fontSize: 14, color: "var(--text-dim)", textAlign: "center" }}>
            Add questions above to begin the viva session
          </p>
        ) : (
          <>
            <AnimatedDice value={diceValue} rolling={rolling} onRoll={handleRoll} size="lg" />

            <AnimatePresence mode="wait">
              {current ? (
                <motion.div
                  key={current}
                  className="result-card"
                  style={{ width: "100%", position: "relative", overflow: "hidden" }}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <span className="question-number">?</span>
                  <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--gold)", textTransform: "uppercase", marginBottom: 8 }}>
                    Current Question
                  </p>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, lineHeight: 1.5, color: "var(--text-primary)", paddingRight: 48 }}>
                    {current}
                  </p>
                </motion.div>
              ) : (
                <motion.p
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ fontSize: 13, color: "var(--text-dim)" }}
                >
                  Tap the dice to draw a question
                </motion.p>
              )}
            </AnimatePresence>

            <button className="btn-gold" onClick={handleRoll} disabled={rolling} style={{ minWidth: 180 }}>
              {rolling ? "Drawing…" : current ? "Next Question" : "Begin Viva"}
            </button>

            {history.length > 1 && (
              <div style={{ width: "100%", borderTop: "1px solid var(--glass-border)", paddingTop: 16 }}>
                <p style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
                  Asked ({history.length - 1})
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {history.slice(1).map((q, i) => (
                    <span key={i} className="history-chip used"
                      title={q}
                      style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {q.length > 22 ? q.slice(0, 22) + "…" : q}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── GAMES HUB ────────────────────────────────────────────────────────────────
const GAME_CATALOG = [
  {
    id: "tod",
    name: "Dice Truth or Dare",
    icon: "🎭",
    tag: "Party",
    desc: "Roll to decide: odd = Truth, even = Dare. The number sets the intensity (1–2 mild, 3–4 medium, 5–6 spicy).",
  },
  {
    id: "hl",
    name: "Higher / Lower",
    icon: "📈",
    tag: "Duel",
    desc: "Player 1 rolls. Player 2 guesses: will the next roll be higher or lower? First to 5 correct wins.",
  },
  {
    id: "challenge",
    name: "Challenge Ladder",
    icon: "🏆",
    tag: "Group",
    desc: "Each face maps to a 10-second challenge (push-ups, tongue twister, etc.). Can't do it? Take a sip.",
  },
  {
    id: "story",
    name: "Story Builder",
    icon: "📖",
    tag: "Creative",
    desc: "Roll determines who adds to the story. 1 = protagonist, 2 = setting, 3 = plot twist… build collectively.",
  },
  {
    id: "war",
    name: "Dice War",
    icon: "⚔️",
    tag: "Duel",
    desc: "Both players roll simultaneously. Highest wins the round. Best of 7 decides the champion.",
  },
  {
    id: "lucky",
    name: "Lucky Sevens",
    icon: "🍀",
    tag: "Gambling",
    desc: "Two dice. Hit exactly 7 = jackpot. Closest wins the pot if no 7 after 3 rounds each.",
  },
  {
    id: "categories",
    name: "Roll & Category",
    icon: "🧠",
    tag: "Trivia",
    desc: "Each face = a trivia category. Name 5 items in that category before the timer (30s). Fail = forfeit.",
  },
];

const TOD_TRUTHS = [
  "What's the most embarrassing thing on your phone?",
  "Have you ever lied to get out of plans?",
  "What's a secret talent nobody knows about?",
  "What's the weirdest dream you've had recently?",
  "Have you ever had a crush on a teacher?",
];
const TOD_DARES = [
  "Do your best celebrity impression for 30 seconds.",
  "Let someone go through your phone for 60 seconds.",
  "Call the 3rd contact in your phone and sing happy birthday.",
  "Speak only in whispers for the next 2 rounds.",
  "Do 15 push-ups right now.",
];

function TruthOrDareGame() {
  const [diceValue, setDiceValue] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState(null);

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setDiceValue(val);
      const isOdd = val % 2 !== 0;
      const pool = isOdd ? TOD_TRUTHS : TOD_DARES;
      const prompt = pool[Math.floor(Math.random() * pool.length)];
      setResult({ type: isOdd ? "TRUTH" : "DARE", prompt, val });
      setRolling(false);
    }, 750);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <AnimatedDice value={diceValue} rolling={rolling} onRoll={roll} size="lg" />
      <AnimatePresence mode="wait">
        {result && !rolling && (
          <motion.div
            key={result.prompt}
            className="result-card"
            style={{ width: "100%", textAlign: "center" }}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          >
            <span style={{
              display: "inline-block", fontSize: 11, letterSpacing: "0.12em",
              textTransform: "uppercase", padding: "4px 12px", borderRadius: 20, marginBottom: 10,
              background: result.type === "TRUTH" ? "rgba(59,130,246,0.12)" : "rgba(239,68,68,0.12)",
              color: result.type === "TRUTH" ? "#60a5fa" : "#f87171",
              border: `1px solid ${result.type === "TRUTH" ? "rgba(59,130,246,0.2)" : "rgba(239,68,68,0.2)"}`,
            }}>
              {result.type} · Intensity {result.val <= 2 ? "Mild" : result.val <= 4 ? "Medium" : "Spicy"}
            </span>
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, lineHeight: 1.6 }}>{result.prompt}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <button className="btn-gold" onClick={roll} disabled={rolling} style={{ minWidth: 160 }}>
        {rolling ? "Rolling…" : "Roll"}
      </button>
    </div>
  );
}

function HigherLowerGame() {
  const [prev, setPrev] = useState(null);
  const [current, setCurrent] = useState(null);
  const [score, setScore] = useState({ correct: 0, wrong: 0 });
  const [guess, setGuess] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [phase, setPhase] = useState("first"); // first | guess | result
  const [resultMsg, setResultMsg] = useState("");

  const rollFirst = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setCurrent(val); setPrev(null); setGuess(null);
      setPhase("guess"); setRolling(false); setResultMsg("");
    }, 700);
  };

  const makeGuess = (g) => {
    if (rolling || phase !== "guess") return;
    setGuess(g); setRolling(true);
    setTimeout(() => {
      const next = Math.floor(Math.random() * 6) + 1;
      const correct =
        (g === "higher" && next > current) ||
        (g === "lower" && next < current) ||
        (next === current && g === "equal");
      setPrev(current); setCurrent(next);
      setScore(s => correct ? { ...s, correct: s.correct + 1 } : { ...s, wrong: s.wrong + 1 });
      setResultMsg(correct ? "Correct!" : `Wrong — it was ${next}`);
      setPhase("result"); setRolling(false);
    }, 700);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 4 }}>✓ Correct</p>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 22, color: "var(--success)" }}>{score.correct}</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 4 }}>✗ Wrong</p>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 22, color: "var(--danger)" }}>{score.wrong}</p>
        </div>
      </div>

      <AnimatedDice value={current || 1} rolling={rolling} onRoll={() => {}} size="lg" />

      {phase === "first" && (
        <button className="btn-gold" onClick={rollFirst}>Start — Roll First Die</button>
      )}

      {phase === "guess" && !rolling && (
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-ghost" onClick={() => makeGuess("lower")}>Lower ↓</button>
          <button className="btn-ghost" onClick={() => makeGuess("same")}>Same =</button>
          <button className="btn-ghost" onClick={() => makeGuess("higher")}>Higher ↑</button>
        </div>
      )}

      {phase === "result" && (
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: resultMsg.startsWith("Correct") ? "var(--success)" : "var(--danger)" }}>
            {resultMsg}
          </p>
          <button className="btn-gold" onClick={() => setPhase("guess")}>Guess Again</button>
        </div>
      )}
    </div>
  );
}

function GamesHub() {
  const [selected, setSelected] = useState(null);

  const game = GAME_CATALOG.find(g => g.id === selected);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="glass-panel" style={{ padding: 24 }}>
        <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 4 }}>
          Game Hub
        </p>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400 }}>
          Choose Your Game
        </h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {GAME_CATALOG.map(g => (
          <div
            key={g.id}
            className={`game-card ${selected === g.id ? "selected" : ""}`}
            onClick={() => setSelected(g.id)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 20 }}>{g.icon}</span>
              <span className="badge" style={{ fontSize: 10 }}>{g.tag}</span>
            </div>
            <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{g.name}</p>
            <p style={{ fontSize: 12, color: "var(--text-dim)", lineHeight: 1.5 }}>{g.desc}</p>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected}
            className="glass-panel"
            style={{ padding: 28 }}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 24 }}>{game.icon}</span>
              <div>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>{game.name}</p>
                <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>{game.desc}</p>
              </div>
            </div>
            {selected === "tod" && <TruthOrDareGame />}
            {selected === "hl" && <HigherLowerGame />}
            {!["tod", "hl"].includes(selected) && (
              <p style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 13, padding: "20px 0" }}>
                Full logic for this game coming soon — tap Truth or Dare or Higher/Lower for a live demo.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── PURE DICE VIEW ───────────────────────────────────────────────────────────
function PureDice() {
  const [value, setValue] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState([]);

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      const v = Math.floor(Math.random() * 6) + 1;
      setValue(v);
      setHistory(h => [v, ...h].slice(0, 12));
      setRolling(false);
    }, 750);
  };

  return (
    <div className="glass-panel" style={{ padding: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 400, letterSpacing: "0.04em" }}>
        {value}
      </p>
      <AnimatedDice value={value} rolling={rolling} onRoll={roll} size="lg" />
      <button className="btn-gold" onClick={roll} disabled={rolling} style={{ minWidth: 200, fontSize: 15 }}>
        {rolling ? "Rolling…" : "Tap to Roll"}
      </button>
      {history.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {history.map((v, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>
              <DiceFace value={v} size="normal" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
function Landing({ onEnter }) {
  const [rolling, setRolling] = useState(false);
  const [value, setValue] = useState(1);

  const handleTap = () => {
    if (rolling) return;
    setRolling(true);
    setTimeout(() => {
      setValue(Math.floor(Math.random() * 6) + 1);
      setRolling(false);
      setTimeout(onEnter, 200);
    }, 700);
  };

  return (
    <motion.div
      style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 32,
        padding: 24, position: "relative", zIndex: 1,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      >
        <p style={{ textAlign: "center", fontSize: 11, letterSpacing: "0.25em", color: "var(--gold)", textTransform: "uppercase", marginBottom: 12 }}>
          Premium Dice Experience
        </p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 52, fontWeight: 700, textAlign: "center", letterSpacing: "-0.01em", lineHeight: 1.1 }}>
          Roll The Dice
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, type: "spring" }}
      >
        <AnimatedDice value={value} rolling={rolling} onRoll={handleTap} size="lg" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        style={{ fontSize: 13, color: "var(--text-dim)", letterSpacing: "0.06em" }}
      >
        Tap the dice to enter
      </motion.p>
    </motion.div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dice", label: "Dice" },
  { id: "games", label: "Games" },
  { id: "exam", label: "Exam" },
  { id: "viva", label: "Viva" },
];

export default function App() {
  const [landed, setLanded] = useState(false);
  const [tab, setTab] = useState("dice");

  return (
    <>
      <style>{css}</style>
      <div className="app-bg" />

      <AnimatePresence mode="wait">
        {!landed ? (
          <Landing key="landing" onEnter={() => setLanded(true)} />
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}
          >
            {/* Top Bar */}
            <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: "var(--gold)" }}>
                RTD
              </span>
              <span style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                v1.0
              </span>
            </div>

            {/* Content */}
            <div style={{ flex: 1, padding: "20px 16px 100px", maxWidth: 480, margin: "0 auto", width: "100%" }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab === "dice" && <PureDice />}
                  {tab === "games" && <GamesHub />}
                  {tab === "exam" && <ExamMode />}
                  {tab === "viva" && <VivaMode />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Nav */}
            <div style={{
              position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)",
              width: "calc(100% - 32px)", maxWidth: 448, zIndex: 100,
            }}>
              <div className="glass-panel" style={{ padding: "6px", display: "flex", gap: 2 }}>
                {TABS.map(t => (
                  <div
                    key={t.id}
                    className={`nav-tab ${tab === t.id ? "active" : ""}`}
                    onClick={() => setTab(t.id)}
                  >
                    {tab === t.id && (
                      <motion.div
                        layoutId="nav-pill"
                        style={{
                          position: "absolute", inset: 0,
                          background: "var(--gold-dim)",
                          border: "1px solid rgba(201,168,76,0.2)",
                          borderRadius: 10,
                          zIndex: -1,
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    {t.label}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}