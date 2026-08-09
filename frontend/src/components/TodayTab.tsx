import React, { useState, useEffect } from "react";
import { saveDailyLog, getLocalDateString } from "../api";
import type { DailyLog } from "../api";
import { Flame, Droplet, Moon, Activity, Plus, Check } from "lucide-react";

interface TodayTabProps {
  initialLog: DailyLog | null;
  onLogUpdated: (log: DailyLog) => void;
  onNavigateToWorkout: () => void;
  currentWeek: number;
  streak: number;
}

interface ProgressRingProps {
  value: number;
  max: number;
  color: string;
  icon: React.ReactNode;
  unit: string;
  label: string;
}

const ProgressRing: React.FC<ProgressRingProps> = ({ value, max, color, icon, unit, label }) => {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="ring-container" style={{ '--accent': color } as React.CSSProperties}>
      <svg className="ring-svg">
        <circle className="ring-circle-bg" cx="38" cy="38" r={radius} />
        <circle
          className="ring-circle-progress"
          cx="38"
          cy="38"
          r={radius}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ stroke: color }}
        />
      </svg>
      <div className="ring-center-content">
        <div style={{ color: color, display: 'flex', alignItems: 'center' }}>{icon}</div>
        <span style={{ fontSize: "12px", fontWeight: "bold", color: "#f3f4f6", marginTop: "2px" }}>
          {value.toFixed(value % 1 === 0 ? 0 : 1)}
        </span>
        <span style={{ fontSize: "8px", color: "#9ca3af" }}>{unit}</span>
      </div>
    </div>
  );
};

export const TodayTab: React.FC<TodayTabProps> = ({ initialLog, onLogUpdated, onNavigateToWorkout, currentWeek, streak }) => {
  const dateStr = getLocalDateString();
  
  // Local state for daily logger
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
    SleepTarget: 8,
    SleepActual: null,
    PostLunchWalk: 0,
    PostDinnerWalk: 0,
    RestingEnergy: 5,
    HungerCravings: 5,
    OverallMood: 5,
    PeriodDay: null,
    PeriodFlow: "None",
    AcneRating: null,
    PelvicDiscomfort: null
  });

  useEffect(() => {
    if (initialLog) {
      setLog(initialLog);
    }
  }, [initialLog]);

  // Handle changes and sync to backend
  const updateLogField = async (fields: Partial<DailyLog>) => {
    const updated = { ...log, ...fields };
    setLog(updated);
    onLogUpdated(updated);
    await saveDailyLog(updated);
  };

  // Helper to determine scheduled workout based on the current day
  const getTodayWorkout = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = days[new Date().getDay()];
    
    switch (dayName) {
      case "Monday":
        return { name: "Lower Body + Core Focus", type: "Resistance Strength", desc: "Squats, lunges, and abdominal stabilization." };
      case "Tuesday":
        return { name: "Brisk Walking Interval", type: "Cardio", desc: "30-35 mins active jog-walk tempo." };
      case "Wednesday":
        return { name: "Upper Body + Core Focus", type: "Resistance Strength", desc: "Backpack rows, push-ups, and planks." };
      case "Thursday":
        return { name: "Rest & Mobility Flow", type: "Mobility", desc: "Cat-cow, child's pose, hip flexor stretch." };
      case "Friday":
        return { name: "Full Body Blast", type: "Resistance Strength", desc: "Combination strength loops and bodyweight conditioning." };
      case "Saturday":
        return { name: "Long Outdoor Walk / Jog", type: "Cardio", desc: "Steady brisk pace walker-jog sequence." };
      default:
        return { name: "Active Recovery & Self-Care", type: "Recovery", desc: "Gentle walks, breathing sessions, and sleep focus." };
    }
  };

  const todayWorkout = getTodayWorkout();

  // Water increment helper
  const addWater = () => {
    const newVal = Math.min(6, log.WaterActual + 0.25);
    updateLogField({ WaterActual: newVal });
  };

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <div className="animate-fade-in" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
      
      {/* Header Info */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 700 }}>Today's Hub</h2>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Week {currentWeek} of 12 &bull; {getFormattedDate()}</span>
        </div>
        <div style={{
          background: "rgba(255,255,255,0.05)",
          padding: "6px 14px",
          borderRadius: "12px",
          border: "1px solid var(--border-color)",
          display: "flex",
          alignItems: "center",
          gap: "6px"
        }}>
          <span style={{ fontSize: "16px" }}>🔥</span>
          <span style={{ fontSize: "14px", fontWeight: "bold", color: "var(--accent-workout)" }}>{streak} Day Streak</span>
        </div>
      </div>

      {/* Target Progress Barometer Rings */}
      <div className="card-glass" style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
        <ProgressRing
          value={log.CalorieActual ?? 0}
          max={log.CalorieTarget}
          color="var(--accent-today)"
          icon={<Flame size={14} />}
          unit="kcal"
          label="Calories"
        />
        <ProgressRing
          value={log.ProteinActual ?? 0}
          max={log.ProteinTarget}
          color="var(--accent-workout)"
          icon={<Activity size={14} />}
          unit="g"
          label="Protein"
        />
        <ProgressRing
          value={log.WaterActual}
          max={log.WaterTarget}
          color="var(--accent-nutrition)"
          icon={<Droplet size={14} />}
          unit="L"
          label="Water"
        />
        <ProgressRing
          value={log.SleepActual ?? 0}
          max={log.SleepTarget}
          color="var(--accent-cycle)"
          icon={<Moon size={14} />}
          unit="h"
          label="Sleep"
        />
      </div>

      {/* Macronutrient Ratios Progress Bars */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "var(--text-secondary)" }}>Macronutrient Ratios</h3>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ color: "var(--text-secondary)" }}>Protein</span>
              <span style={{ fontWeight: "600" }}>{log.ProteinActual ?? 0}g / {log.ProteinTarget}g</span>
            </div>
            <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px" }}>
              <div style={{ height: "100%", width: `${Math.min(100, ((log.ProteinActual ?? 0) / log.ProteinTarget) * 100)}%`, background: "var(--accent-workout)", borderRadius: "3px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ color: "var(--text-secondary)" }}>Fats</span>
              <span style={{ fontWeight: "600" }}>{log.FatActual ?? 0}g / {log.FatTarget}g</span>
            </div>
            <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px" }}>
              <div style={{ height: "100%", width: `${Math.min(100, ((log.FatActual ?? 0) / log.FatTarget) * 100)}%`, background: "var(--accent-trends)", borderRadius: "3px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ color: "var(--text-secondary)" }}>Carbohydrates</span>
              <span style={{ fontWeight: "600" }}>{log.CarbsActual ?? 0}g / {log.CarbsTarget}g</span>
            </div>
            <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px" }}>
              <div style={{ height: "100%", width: `${Math.min(100, ((log.CarbsActual ?? 0) / log.CarbsTarget) * 100)}%`, background: "var(--accent-today)", borderRadius: "3px" }} />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ color: "var(--text-secondary)" }}>Fiber</span>
              <span style={{ fontWeight: "600" }}>{log.FiberActual ?? 0}g / {log.FiberTarget}g</span>
            </div>
            <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px" }}>
              <div style={{ height: "100%", width: `${Math.min(100, ((log.FiberActual ?? 0) / log.FiberTarget) * 100)}%`, background: "var(--accent-nutrition)", borderRadius: "3px" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Macro adjustment / quick adds */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="grid-2">
          <div className="card-glass" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Log Calories</span>
              <span style={{ fontSize: "11px", color: "var(--accent-today)" }}>Target: 1600</span>
            </div>
            <input
              type="number"
              placeholder="e.g. 1500"
              value={log.CalorieActual || ""}
              onChange={(e) => updateLogField({ CalorieActual: parseInt(e.target.value) || null })}
              style={{
                background: "rgba(0,0,0,0.2)",
                border: "1px solid var(--border-color)",
                borderRadius: "10px",
                color: "#fff",
                padding: "8px 12px",
                fontSize: "14px",
                outline: "none"
              }}
            />
          </div>

          <div className="card-glass" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Log Protein</span>
              <span style={{ fontSize: "11px", color: "var(--accent-workout)" }}>Target: 90g</span>
            </div>
            <input
              type="number"
              placeholder="e.g. 85"
              value={log.ProteinActual || ""}
              onChange={(e) => updateLogField({ ProteinActual: parseInt(e.target.value) || null })}
              style={{
                background: "rgba(0,0,0,0.2)",
                border: "1px solid var(--border-color)",
                borderRadius: "10px",
                color: "#fff",
                padding: "8px 12px",
                fontSize: "14px",
                outline: "none"
              }}
            />
          </div>
        </div>

        <div className="card-glass" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Log Macros</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Targets: 55g F / 170g C / 28g Fi</span>
          </div>
          
          <div className="grid-3" style={{ gap: "8px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "11px", color: "var(--text-secondary)", textAlign: "center" }}>Fats (g)</span>
              <input
                type="number"
                placeholder="55"
                value={log.FatActual || ""}
                onChange={(e) => updateLogField({ FatActual: parseInt(e.target.value) || null })}
                style={{
                  background: "rgba(0,0,0,0.2)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  color: "#fff",
                  padding: "6px 8px",
                  fontSize: "12px",
                  outline: "none",
                  textAlign: "center",
                  width: "100%"
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "11px", color: "var(--text-secondary)", textAlign: "center" }}>Carbs (g)</span>
              <input
                type="number"
                placeholder="170"
                value={log.CarbsActual || ""}
                onChange={(e) => updateLogField({ CarbsActual: parseInt(e.target.value) || null })}
                style={{
                  background: "rgba(0,0,0,0.2)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  color: "#fff",
                  padding: "6px 8px",
                  fontSize: "12px",
                  outline: "none",
                  textAlign: "center",
                  width: "100%"
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "11px", color: "var(--text-secondary)", textAlign: "center" }}>Fiber (g)</span>
              <input
                type="number"
                placeholder="28"
                value={log.FiberActual || ""}
                onChange={(e) => updateLogField({ FiberActual: parseInt(e.target.value) || null })}
                style={{
                  background: "rgba(0,0,0,0.2)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  color: "#fff",
                  padding: "6px 8px",
                  fontSize: "12px",
                  outline: "none",
                  textAlign: "center",
                  width: "100%"
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Water Quick Add */}
      <div className="card-glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px" }}>
        <div>
          <div style={{ fontSize: "14px", fontWeight: "bold" }}>Water Intake Tracker</div>
          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Target: {log.WaterTarget} Liters (Currently {log.WaterActual}L)</div>
        </div>
        <button
          onClick={addWater}
          className="btn-primary"
          style={{
            '--accent': 'var(--accent-nutrition)',
            padding: "8px 14px",
            borderRadius: "10px"
          } as React.CSSProperties}
        >
          <Plus size={16} /> +250ml
        </button>
      </div>

      {/* Today's Workout Quick Card */}
      <div className="card-glass" style={{
        position: "relative",
        overflow: "hidden",
        borderLeft: "4px solid var(--accent-workout)"
      }}>
        <div style={{ position: "absolute", top: "10px", right: "14px", fontSize: "11px", color: "var(--accent-workout)", fontWeight: "bold", textTransform: "uppercase" }}>
          {todayWorkout.type}
        </div>
        <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>TODAY'S SCHEDULED SESSION</div>
        <div style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "8px" }}>{todayWorkout.name}</div>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "16px", lineHeight: "1.4" }}>
          {todayWorkout.desc}
        </p>
        <button
          onClick={onNavigateToWorkout}
          className="btn-primary"
          style={{
            '--accent': 'var(--accent-workout)',
            width: "100%",
            padding: "10px 16px",
            borderRadius: "12px",
            fontSize: "13px"
          } as React.CSSProperties}
        >
          Start Workout Session
        </button>
      </div>

      {/* Post-Meal Walk Checklist */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Post-Meal Insulin Sensitivity Walks</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label className="checkbox-container" style={{ '--accent': 'var(--accent-nutrition)' } as React.CSSProperties}>
            <input
              type="checkbox"
              checked={log.PostLunchWalk === 1}
              onChange={(e) => updateLogField({ PostLunchWalk: e.target.checked ? 1 : 0 })}
            />
            <span className="checkbox-custom" />
            <div>
              <div style={{ fontSize: "14px", fontWeight: "medium" }}>Post-Lunch Walk</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>10-15 minutes light stroll</div>
            </div>
          </label>

          <label className="checkbox-container" style={{ '--accent': 'var(--accent-nutrition)' } as React.CSSProperties}>
            <input
              type="checkbox"
              checked={log.PostDinnerWalk === 1}
              onChange={(e) => updateLogField({ PostDinnerWalk: e.target.checked ? 1 : 0 })}
            />
            <span className="checkbox-custom" />
            <div>
              <div style={{ fontSize: "14px", fontWeight: "medium" }}>Post-Dinner Walk</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>10-15 minutes light stroll</div>
            </div>
          </label>
        </div>
      </div>

      {/* Non-Scale Check-In (Sliders) */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Non-Scale Check-In (1 - 10)</h3>
        
        {/* Slider 1: Resting Energy */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)" }}>Resting Energy Level</span>
            <span style={{ fontWeight: "bold", color: "var(--accent-today)" }}>{log.RestingEnergy ?? 5} / 10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            className="slider-custom"
            value={log.RestingEnergy ?? 5}
            onChange={(e) => updateLogField({ RestingEnergy: parseInt(e.target.value) })}
            style={{ '--accent': 'var(--accent-today)' } as React.CSSProperties}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--text-muted)", marginTop: "-10px" }}>
            <span>Exhausted</span>
            <span>Energized</span>
          </div>
        </div>

        {/* Slider 2: Hunger & Cravings */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)" }}>Hunger & Cravings Level</span>
            <span style={{ fontWeight: "bold", color: "var(--accent-workout)" }}>{log.HungerCravings ?? 5} / 10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            className="slider-custom"
            value={log.HungerCravings ?? 5}
            onChange={(e) => updateLogField({ HungerCravings: parseInt(e.target.value) })}
            style={{ '--accent': 'var(--accent-workout)' } as React.CSSProperties}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--text-muted)", marginTop: "-10px" }}>
            <span>Calm & Full</span>
            <span>Intense Cravings</span>
          </div>
        </div>

        {/* Slider 3: Overall Mood */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)" }}>Overall Mood</span>
            <span style={{ fontWeight: "bold", color: "var(--accent-cycle)" }}>{log.OverallMood ?? 5} / 10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            className="slider-custom"
            value={log.OverallMood ?? 5}
            onChange={(e) => updateLogField({ OverallMood: parseInt(e.target.value) })}
            style={{ '--accent': 'var(--accent-cycle)' } as React.CSSProperties}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--text-muted)", marginTop: "-10px" }}>
            <span>Stressed/Low</span>
            <span>Stable/Happy</span>
          </div>
        </div>
      </div>
    </div>
  );
};
