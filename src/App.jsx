import { useState, useEffect, useCallback } from "react";

const DEFAULT_WATER_GOAL = 4000;
const DEFAULT_SALT_GOAL = 3000;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadState() {
  try {
    const today = getTodayKey();
    const daily = localStorage.getItem(`daily:${today}`);
    const goals = localStorage.getItem("goals");
    return {
      water: daily ? JSON.parse(daily).water : 0,
      salt: daily ? JSON.parse(daily).salt : 0,
      waterGoal: goals ? JSON.parse(goals).waterGoal : DEFAULT_WATER_GOAL,
      saltGoal: goals ? JSON.parse(goals).saltGoal : DEFAULT_SALT_GOAL,
    };
  } catch {
    return { water: 0, salt: 0, waterGoal: DEFAULT_WATER_GOAL, saltGoal: DEFAULT_SALT_GOAL };
  }
}

function saveDaily(water, salt) {
  const today = getTodayKey();
  localStorage.setItem(`daily:${today}`, JSON.stringify({ water, salt }));
}

function saveGoals(waterGoal, saltGoal) {
  localStorage.setItem("goals", JSON.stringify({ waterGoal, saltGoal }));
}

function CircleProgress({ value, max, color, size = 150, label, unit, onReset, onGoalEdit }) {
  const radius = size / 2 - 14;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);
  const isComplete = value >= max;
  const displayVal = unit === "ml"
    ? (value >= 1000 ? (value / 1000).toFixed(1).replace(".", ",") + " l" : value + " ml")
    : (value >= 1000 ? (value / 1000).toFixed(1).replace(".", ",") + " g" : value + " mg");
  const goalDisplay = unit === "ml"
    ? (max >= 1000 ? (max / 1000).toFixed(1).replace(".", ",") + " l" : max + " ml")
    : (max >= 1000 ? (max / 1000).toFixed(1).replace(".", ",") + " g" : max + " mg");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e1e1e" strokeWidth={11} />
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={isComplete ? "#39d98a" : color}
            strokeWidth={11}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.4s ease, stroke 0.3s ease" }}
          />
        </svg>
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2
        }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: isComplete ? "#39d98a" : "#f0f0f0" }}>
            {displayVal}
          </span>
          <span style={{ fontSize: 10, color: "#555" }}>von {goalDisplay}</span>
          {isComplete && <span style={{ fontSize: 11, color: "#39d98a" }}>✓ Ziel erreicht</span>}
        </div>
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#ccc", letterSpacing: "0.06em", textTransform: "uppercase" }}>
          {label}
        </div>
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button onClick={onGoalEdit} style={ghostBtn(color)}>Ziel</button>
        <button onClick={onReset} style={ghostBtn("#666")}>Reset</button>
      </div>
    </div>
  );
}

function ghostBtn(color) {
  return {
    background: "transparent", color, border: `1px solid ${color}55`,
    borderRadius: 8, padding: "4px 12px", fontSize: 11, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit"
  };
}

function QuickBtn({ label, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, background: "#181818", border: `1.5px solid ${color}22`,
        color: "#ccc", borderRadius: 10, padding: "10px 4px",
        fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
        transition: "all 0.15s", userSelect: "none"
      }}
      onTouchStart={e => e.currentTarget.style.background = "#222"}
      onTouchEnd={e => e.currentTarget.style.background = "#181818"}
    >
      <span style={{ color, fontSize: 15, lineHeight: 1 }}>+</span>
      <span>{label}</span>
    </button>
  );
}

function CustomInput({ color, unit, onAdd }) {
  const [val, setVal] = useState("");
  const handle = () => {
    const n = parseInt(val, 10);
    if (n > 0) { onAdd(n); setVal(""); }
  };
  return (
    <div style={{ display: "flex", gap: 8, padding: "6px 20px 0" }}>
      <input
        type="number"
        inputMode="numeric"
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => e.key === "Enter" && handle()}
        placeholder={`Eigene Menge (${unit})`}
        style={{
          flex: 1, background: "#161616", border: "1px solid #252525",
          borderRadius: 10, padding: "10px 12px", fontSize: 14, color: "#ccc",
          fontFamily: "inherit", outline: "none"
        }}
      />
      <button onClick={handle} style={{
        background: `${color}18`, border: `1.5px solid ${color}40`,
        color, borderRadius: 10, padding: "10px 20px",
        fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit"
      }}>+</button>
    </div>
  );
}

function GoalModal({ type, current, onSave, onClose }) {
  const [val, setVal] = useState(String(current));
  const isWater = type === "water";
  const color = isWater ? "#2196f3" : "#ab47bc";
  const label = isWater ? "Wasser-Ziel in ml" : "Salz-Ziel in mg";

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000c", display: "flex",
      alignItems: "flex-end", justifyContent: "center", zIndex: 200,
      paddingBottom: "env(safe-area-inset-bottom)"
    }} onClick={onClose}>
      <div style={{
        background: "#1c1c1e", borderRadius: "20px 20px 0 0",
        padding: "24px 24px 32px", width: "100%", maxWidth: 480
      }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: "#444", borderRadius: 2, margin: "0 auto 20px" }} />
        <div style={{ fontSize: 17, fontWeight: 700, color: "#f0f0f0", marginBottom: 16 }}>
          {isWater ? "💧" : "🧂"} {label}
        </div>
        <input
          type="number"
          inputMode="numeric"
          value={val}
          onChange={e => setVal(e.target.value)}
          autoFocus
          style={{
            width: "100%", background: "#111", border: `1.5px solid ${color}50`,
            borderRadius: 12, padding: "14px 16px", fontSize: 18,
            color: "#f0f0f0", fontFamily: "inherit", outline: "none", marginBottom: 16
          }}
        />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, background: "#2a2a2a", border: "none", borderRadius: 12,
            color: "#888", padding: 14, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
          }}>Abbrechen</button>
          <button onClick={() => { const n = parseInt(val, 10); if (n > 0) onSave(n); }} style={{
            flex: 1, background: color, border: "none", borderRadius: 12,
            color: "#fff", padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit"
          }}>Speichern</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [water, setWater] = useState(0);
  const [salt, setSalt] = useState(0);
  const [waterGoal, setWaterGoal] = useState(DEFAULT_WATER_GOAL);
  const [saltGoal, setSaltGoal] = useState(DEFAULT_SALT_GOAL);
  const [modal, setModal] = useState(null);
  const [log, setLog] = useState([]);

  useEffect(() => {
    const s = loadState();
    setWater(s.water); setSalt(s.salt);
    setWaterGoal(s.waterGoal); setSaltGoal(s.saltGoal);
  }, []);

  const addLog = useCallback((msg) => {
    const time = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    setLog(prev => [{ msg, time, id: Date.now() }, ...prev].slice(0, 15));
  }, []);

  const addWater = useCallback((amount) => {
    setWater(prev => {
      const next = prev + amount;
      setSalt(s => { saveDaily(next, s); return s; });
      addLog(`+${amount} ml Wasser`);
      return next;
    });
  }, [addLog]);

  const addSalt = useCallback((amount) => {
    setSalt(prev => {
      const next = prev + amount;
      setWater(w => { saveDaily(w, next); return w; });
      addLog(`+${amount} mg Salz`);
      return next;
    });
  }, [addLog]);

  const resetWater = () => {
    setWater(0);
    setSalt(s => { saveDaily(0, s); return s; });
    addLog("Wasser zurückgesetzt");
  };

  const resetSalt = () => {
    setSalt(0);
    setWater(w => { saveDaily(w, 0); return w; });
    addLog("Salz zurückgesetzt");
  };

  const handleGoalSave = (type, val) => {
    if (type === "water") {
      setWaterGoal(val); saveGoals(val, saltGoal);
    } else {
      setSaltGoal(val); saveGoals(waterGoal, val);
    }
    setModal(null);
  };

  const today = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{
      minHeight: "100dvh", background: "#111",
      maxWidth: 480, margin: "0 auto",
      paddingTop: "env(safe-area-inset-top)",
      paddingBottom: "calc(env(safe-area-inset-bottom) + 20px)"
    }}>
      {/* Header */}
      <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #1a1a1a" }}>
        <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 4 }}>
          Prep Tracker
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#e0e0e0" }}>{today}</div>
      </div>

      {/* Rings */}
      <div style={{ display: "flex", justifyContent: "space-around", padding: "28px 12px 12px" }}>
        <CircleProgress
          value={water} max={waterGoal} color="#2196f3"
          label="Wasser" unit="ml"
          onReset={resetWater}
          onGoalEdit={() => setModal("water")}
        />
        <CircleProgress
          value={salt} max={saltGoal} color="#ab47bc"
          label="Salz" unit="mg"
          onReset={resetSalt}
          onGoalEdit={() => setModal("salt")}
        />
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "#1a1a1a", margin: "8px 20px" }} />

      {/* Water section */}
      <div style={{ padding: "14px 20px 0" }}>
        <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>
          💧 Wasser
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[150, 250, 330, 500].map(a => (
            <QuickBtn key={a} label={`${a} ml`} color="#2196f3" onClick={() => addWater(a)} />
          ))}
        </div>
      </div>
      <CustomInput color="#2196f3" unit="ml" onAdd={addWater} />

      <div style={{ height: 1, background: "#1a1a1a", margin: "18px 20px 0" }} />

      {/* Salt section */}
      <div style={{ padding: "14px 20px 0" }}>
        <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>
          🧂 Salz
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[200, 500, 1000, 2000].map(a => (
            <QuickBtn key={a} label={a < 1000 ? `${a} mg` : `${a / 1000}g`} color="#ab47bc" onClick={() => addSalt(a)} />
          ))}
        </div>
      </div>
      <CustomInput color="#ab47bc" unit="mg" onAdd={addSalt} />

      {/* Log */}
      {log.length > 0 && (
        <div style={{ margin: "20px 20px 0", background: "#161616", borderRadius: 14, padding: "14px 16px" }}>
          <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>
            Verlauf
          </div>
          {log.map(entry => (
            <div key={entry.id} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13, borderBottom: "1px solid #1e1e1e" }}>
              <span style={{ color: "#bbb" }}>{entry.msg}</span>
              <span style={{ color: "#555" }}>{entry.time}</span>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <GoalModal
          type={modal}
          current={modal === "water" ? waterGoal : saltGoal}
          onSave={(val) => handleGoalSave(modal, val)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
