import React, { useState, useEffect } from "react";
import { saveDailyLog, getLocalDateString } from "../api";
import type { DailyLog } from "../api";
import { Moon, Sun, Wind, Play, Pause, Check, Clock, Save, Star } from "lucide-react";

interface CycleSleepTabProps {
  initialLog: DailyLog | null;
  onLogUpdated: (log: DailyLog) => void;
}

const HOURS_LIST = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES_LIST = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

export const CycleSleepTab: React.FC<CycleSleepTabProps> = ({ initialLog, onLogUpdated }) => {
  const dateStr = getLocalDateString();

  // Local state copy of current DailyLog
  const [log, setLog] = useState<DailyLog>({
    Date: dateStr,
    CalorieTarget: 1600,
    CalorieActual: null,
    ProteinTarget: 90,
    ProteinActual: null,
    FatTarget: 55,
    FatActual: null,
    CarbsTarget: 170,
    CarbsActual: null,
    FiberTarget: 28,
    FiberActual: null,
    WaterTarget: 2.3,
    WaterActual: 0,
    SleepTarget: 8.0,
    SleepActual: null,
    PostLunchWalk: 0,
    PostDinnerWalk: 0,
    RestingEnergy: null,
    HungerCravings: null,
    OverallMood: null,
    PeriodDay: null,
    PeriodFlow: "None",
    AcneRating: null,
    PelvicDiscomfort: null
  });

  // Premium AM/PM picker states
  const [bedHour, setBedHour] = useState(10);
  const [bedMin, setBedMin] = useState("30");
  const [bedAmPm, setBedAmPm] = useState("PM");

  const [wakeHour, setWakeHour] = useState(6);
  const [wakeMin, setWakeMin] = useState("30");
  const [wakeAmPm, setWakeAmPm] = useState("AM");

  const [calculatedHours, setCalculatedHours] = useState(8.0);
  const [isLoggedSuccessfully, setIsLoggedSuccessfully] = useState(false);

  useEffect(() => {
    if (initialLog) {
      setLog(initialLog);
    }
  }, [initialLog]);

  // Recalculate sleep duration when custom pickers change
  useEffect(() => {
    let bedtime24H = bedHour;
    if (bedAmPm === "PM" && bedHour < 12) bedtime24H += 12;
    if (bedAmPm === "AM" && bedHour === 12) bedtime24H = 0;

    let waketime24H = wakeHour;
    if (wakeAmPm === "PM" && wakeHour < 12) waketime24H += 12;
    if (wakeAmPm === "AM" && wakeHour === 12) waketime24H = 0;

    const bMinutes = bedtime24H * 60 + parseInt(bedMin);
    const wMinutes = waketime24H * 60 + parseInt(wakeMin);

    let diff = wMinutes - bMinutes;
    if (diff < 0) {
      diff += 1440; // overnight span (24 hours)
    }

    const duration = Math.round((diff / 60) * 10) / 10;
    setCalculatedHours(duration);
  }, [bedHour, bedMin, bedAmPm, wakeHour, wakeMin, wakeAmPm]);

  const handleSaveSleep = async () => {
    const updated = {
      ...log,
      SleepActual: calculatedHours
    };
    setLog(updated);
    onLogUpdated(updated);
    
    const ok = await saveDailyLog(updated);
    if (ok) {
      setIsLoggedSuccessfully(true);
      setTimeout(() => setIsLoggedSuccessfully(false), 3000);
    } else {
      alert("Saved locally! Connection with database backend is down.");
    }
  };

  // Pre-bed checklist
  const [bedtimeChecklist, setBedtimeChecklist] = useState({
    "Screen off / No Reels (60 min pre-bed)": false,
    "Light stretches / Reading session": false,
    "Bedroom cool, dark & quiet": false
  });

  // Breathing timer state (Sleep Prep style)
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Exhale">("Inhale");
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(4); // 4s inhale, 6s exhale
  const [breathingTotalTimeLeft, setBreathingTotalTimeLeft] = useState(300);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (breathingActive) {
      interval = setInterval(() => {
        if (breathingTotalTimeLeft > 0) {
          setBreathingTotalTimeLeft(prev => prev - 1);
        } else {
          setBreathingActive(false);
          alert("Wind-down breathing completed! Sleep well.");
          setBreathingTotalTimeLeft(300);
          setBreathPhase("Inhale");
          setPhaseSecondsLeft(4);
          return;
        }

        setPhaseSecondsLeft(prev => {
          if (prev <= 1) {
            if (breathPhase === "Inhale") {
              setBreathPhase("Exhale");
              return 6;
            } else {
              setBreathPhase("Inhale");
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [breathingActive, breathPhase, breathingTotalTimeLeft]);

  return (
    <div className="animate-fade-in" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
      
      {/* Premium Sleep Logger Container */}
      <div className="card-glass" style={{
        background: "linear-gradient(145deg, rgba(30, 27, 75, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%)",
        border: "1px solid rgba(139, 92, 246, 0.15)",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Sky styling details */}
        <div style={{ position: "absolute", top: "15px", right: "20px", opacity: 0.2, color: "#fff" }}>
          <Star size={12} style={{ animation: "pulse 2s infinite", position: "absolute", right: "20px", top: "5px" }} />
          <Star size={8} style={{ animation: "pulse 1.5s infinite", position: "absolute", right: "45px", top: "15px" }} />
          <Moon size={30} style={{ fill: "#fff" }} />
        </div>

        <div>
          <span style={{ fontSize: "11px", color: "var(--accent-trends)", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px" }}>Sleep Engine</span>
          <h2 style={{ fontSize: "20px", fontWeight: "bold", marginTop: "2px" }}>Sleep Log & Targets</h2>
        </div>

        {/* Time Pickers Grid */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* Bedtime Selection */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "13px", color: "var(--text-secondary)" }}>
              <Moon size={14} style={{ color: "var(--accent-today)" }} />
              <span>Log Bedtime</span>
            </div>
            
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <select
                value={bedHour}
                onChange={(e) => setBedHour(parseInt(e.target.value))}
                style={{
                  flex: 1,
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  color: "#fff",
                  padding: "10px",
                  fontSize: "14px",
                  outline: "none",
                  textAlign: "center",
                  cursor: "pointer"
                }}
              >
                {HOURS_LIST.map(h => <option key={h} value={h} style={{ background: "#000" }}>{h.toString().padStart(2, "0")}</option>)}
              </select>
              
              <span style={{ color: "var(--text-muted)", fontWeight: "bold" }}>:</span>
              
              <select
                value={bedMin}
                onChange={(e) => setBedMin(e.target.value)}
                style={{
                  flex: 1,
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  color: "#fff",
                  padding: "10px",
                  fontSize: "14px",
                  outline: "none",
                  textAlign: "center",
                  cursor: "pointer"
                }}
              >
                {MINUTES_LIST.map(m => <option key={m} value={m} style={{ background: "#000" }}>{m}</option>)}
              </select>

              {/* AM/PM Switcher */}
              <div style={{ display: "flex", background: "rgba(0,0,0,0.3)", borderRadius: "10px", border: "1px solid var(--border-color)", padding: "2px" }}>
                {["AM", "PM"].map(opt => (
                  <button
                    key={opt}
                    onClick={() => setBedAmPm(opt)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "none",
                      background: bedAmPm === opt ? "rgba(139, 92, 246, 0.2)" : "transparent",
                      color: bedAmPm === opt ? "var(--accent-trends)" : "var(--text-muted)",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Waketime Selection */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "13px", color: "var(--text-secondary)" }}>
              <Sun size={14} style={{ color: "var(--color-warning)" }} />
              <span>Log Wake time</span>
            </div>
            
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <select
                value={wakeHour}
                onChange={(e) => setWakeHour(parseInt(e.target.value))}
                style={{
                  flex: 1,
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  color: "#fff",
                  padding: "10px",
                  fontSize: "14px",
                  outline: "none",
                  textAlign: "center",
                  cursor: "pointer"
                }}
              >
                {HOURS_LIST.map(h => <option key={h} value={h} style={{ background: "#000" }}>{h.toString().padStart(2, "0")}</option>)}
              </select>
              
              <span style={{ color: "var(--text-muted)", fontWeight: "bold" }}>:</span>
              
              <select
                value={wakeMin}
                onChange={(e) => setWakeMin(e.target.value)}
                style={{
                  flex: 1,
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  color: "#fff",
                  padding: "10px",
                  fontSize: "14px",
                  outline: "none",
                  textAlign: "center",
                  cursor: "pointer"
                }}
              >
                {MINUTES_LIST.map(m => <option key={m} value={m} style={{ background: "#000" }}>{m}</option>)}
              </select>

              {/* AM/PM Switcher */}
              <div style={{ display: "flex", background: "rgba(0,0,0,0.3)", borderRadius: "10px", border: "1px solid var(--border-color)", padding: "2px" }}>
                {["AM", "PM"].map(opt => (
                  <button
                    key={opt}
                    onClick={() => setWakeAmPm(opt)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "none",
                      background: wakeAmPm === opt ? "rgba(245, 158, 11, 0.2)" : "transparent",
                      color: wakeAmPm === opt ? "var(--color-warning)" : "var(--text-muted)",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Calculated sleep hours block */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 16px",
          background: "rgba(139, 92, 246, 0.08)",
          border: "1px solid rgba(139, 92, 246, 0.2)",
          borderRadius: "14px",
          marginTop: "6px"
        }}>
          <div>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>CALCULATED SLEEP</span>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: "#fff", display: "flex", alignItems: "baseline", gap: "2px", marginTop: "2px" }}>
              {calculatedHours} <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>hours</span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>TARGET</span>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--accent-today)", marginTop: "4px" }}>
              8.0 - 9.0 Hours
            </div>
          </div>
        </div>

        {/* Save button with dynamic states */}
        <button
          onClick={handleSaveSleep}
          className="btn-primary"
          style={{
            '--accent': 'var(--accent-trends)',
            width: "100%",
            padding: "14px",
            borderRadius: "14px",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            background: isLoggedSuccessfully ? "var(--color-success)" : "var(--accent-trends)",
            boxShadow: isLoggedSuccessfully ? "0 0 15px var(--color-success)" : "none"
          } as React.CSSProperties}
        >
          {isLoggedSuccessfully ? (
            <>
              <Check size={18} /> Sleep Log Saved to Excel!
            </>
          ) : (
            <>
              <Save size={18} /> Log Sleep Session
            </>
          )}
        </button>

      </div>

      {/* Pre-Bed Wind Down Checklist */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div>
          <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Pre-Bed Wind-Down Protocol</h3>
          <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Complete these checks 60 minutes prior to bedtime</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {Object.keys(bedtimeChecklist).map((checkKey) => (
            <label key={checkKey} className="checkbox-container" style={{ '--accent': 'var(--accent-today)', padding: "10px 14px" } as React.CSSProperties}>
              <input
                type="checkbox"
                checked={(bedtimeChecklist as any)[checkKey]}
                onChange={(e) => setBedtimeChecklist(prev => ({ ...prev, [checkKey]: e.target.checked }))}
              />
              <span className="checkbox-custom" />
              <span style={{ fontSize: "12px", color: (bedtimeChecklist as any)[checkKey] ? "var(--text-muted)" : "var(--text-primary)" }}>
                {checkKey}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Breathing Guide */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "6px", alignItems: "center", alignSelf: "flex-start" }}>
          <Wind size={16} style={{ color: "var(--accent-cycle)" }} />
          <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>Sleep Prep: 4s:6s Breathing</h3>
        </div>
        <p style={{ fontSize: "11px", color: "var(--text-secondary)", alignSelf: "flex-start", lineHeight: "1.4" }}>
          Wind down your nervous system. Inhale for 4 seconds &rarr; Exhale for 6 seconds.
        </p>

        {/* Breathing Ring UI */}
        <div
          className={`breathing-ring ${breathingActive ? (breathPhase === "Inhale" ? "inhale" : "exhale") : ""}`}
          style={{ '--accent-cycle': 'var(--accent-trends)' } as React.CSSProperties}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: "18px", fontWeight: "bold", textTransform: "uppercase" }}>
              {breathingActive ? breathPhase : "Ready"}
            </span>
            <span style={{ fontSize: "12px", opacity: 0.8, marginTop: "2px" }}>
              {breathingActive ? `${phaseSecondsLeft}s` : "5 min loop"}
            </span>
          </div>
        </div>

        {/* Breathing control panel */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(0,0,0,0.15)", width: "100%", padding: "12px 18px", borderRadius: "14px" }}>
          <div>
            <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>TOTAL SESSION TIMER</div>
            <div style={{ fontSize: "18px", fontWeight: "bold", fontFamily: "monospace" }}>
              {Math.floor(breathingTotalTimeLeft / 60)}:{(breathingTotalTimeLeft % 60).toString().padStart(2, "0")}
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => setBreathingActive(!breathingActive)}
              className="btn-primary"
              style={{
                '--accent': 'var(--accent-trends)',
                padding: "8px 16px",
                borderRadius: "10px",
                fontSize: "12px",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              } as React.CSSProperties}
            >
              {breathingActive ? <Pause size={14} /> : <Play size={14} />}
              {breathingActive ? "Pause" : "Start Flow"}
            </button>
            <button
              onClick={() => {
                setBreathingActive(false);
                setBreathingTotalTimeLeft(300);
                setBreathPhase("Inhale");
                setPhaseSecondsLeft(4);
              }}
              className="btn-secondary"
              style={{
                padding: "8px 12px",
                borderRadius: "10px",
                fontSize: "12px"
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
