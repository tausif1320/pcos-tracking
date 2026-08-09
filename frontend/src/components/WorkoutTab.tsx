import React, { useState, useEffect } from "react";
import { saveWorkoutLogs } from "../api";
import type { WorkoutLog } from "../api";
import { Play, Pause, RotateCcw, Volume2, Plus, Info, Check } from "lucide-react";

// Web Audio API Synth chime player for rest alerts
const playAlertChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Play dual tone (chime bell)
    const now = ctx.currentTime;
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(880, now); // A5
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(1320, now); // E6
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 1.2);
    osc2.stop(now + 1.2);
  } catch (e) {
    console.error("Web Audio API error", e);
  }
};

interface ProgramWeek {
  weekNum: number;
  walkGoalMins: number;
  backpackTargetWeight: number;
  walkJogIntervals: string;
  jogDurationSec: number;
  walkDurationSec: number;
  repeatCount: number;
}

const WEEKS_PROGRAM: ProgramWeek[] = [
  { weekNum: 1, walkGoalMins: 25, backpackTargetWeight: 2, walkJogIntervals: "30s jog / 90s walk x 5 sets", jogDurationSec: 30, walkDurationSec: 90, repeatCount: 5 },
  { weekNum: 2, walkGoalMins: 25, backpackTargetWeight: 2, walkJogIntervals: "30s jog / 90s walk x 5 sets", jogDurationSec: 30, walkDurationSec: 90, repeatCount: 5 },
  { weekNum: 3, walkGoalMins: 30, backpackTargetWeight: 3, walkJogIntervals: "30s jog / 90s walk x 6 sets", jogDurationSec: 30, walkDurationSec: 90, repeatCount: 6 },
  { weekNum: 4, walkGoalMins: 30, backpackTargetWeight: 3, walkJogIntervals: "30s jog / 90s walk x 6 sets", jogDurationSec: 30, walkDurationSec: 90, repeatCount: 6 },
  { weekNum: 5, walkGoalMins: 32, backpackTargetWeight: 4, walkJogIntervals: "45s jog / 75s walk x 6 sets", jogDurationSec: 45, walkDurationSec: 75, repeatCount: 6 },
  { weekNum: 6, walkGoalMins: 32, backpackTargetWeight: 4, walkJogIntervals: "45s jog / 75s walk x 6 sets", jogDurationSec: 45, walkDurationSec: 75, repeatCount: 6 },
  { weekNum: 7, walkGoalMins: 35, backpackTargetWeight: 5, walkJogIntervals: "45s jog / 75s walk x 8 sets", jogDurationSec: 45, walkDurationSec: 75, repeatCount: 8 },
  { weekNum: 8, walkGoalMins: 35, backpackTargetWeight: 5, walkJogIntervals: "45s jog / 75s walk x 8 sets", jogDurationSec: 45, walkDurationSec: 75, repeatCount: 8 },
  { weekNum: 9, walkGoalMins: 38, backpackTargetWeight: 6, walkJogIntervals: "60s jog / 60s walk x 8 sets", jogDurationSec: 60, walkDurationSec: 60, repeatCount: 8 },
  { weekNum: 10, walkGoalMins: 38, backpackTargetWeight: 6, walkJogIntervals: "60s jog / 60s walk x 8 sets", jogDurationSec: 60, walkDurationSec: 60, repeatCount: 8 },
  { weekNum: 11, walkGoalMins: 40, backpackTargetWeight: 7, walkJogIntervals: "60s jog / 60s walk x 10 sets", jogDurationSec: 60, walkDurationSec: 60, repeatCount: 10 },
  { weekNum: 12, walkGoalMins: 40, backpackTargetWeight: 7, walkJogIntervals: "60s jog / 60s walk x 10 sets", jogDurationSec: 60, walkDurationSec: 60, repeatCount: 10 }
];

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  formNotes: string;
}

const ROUTINES: { [key: string]: Exercise[] } = {
  "Lower Body + Core": [
    { name: "Bodyweight squat", sets: 3, reps: "10–15 reps", formNotes: "Keep chest up, hips back, descend to parallel." },
    { name: "Glute bridge", sets: 3, reps: "12–15 reps", formNotes: "Squeeze glutes at the top, keep heels flat on floor." },
    { name: "Reverse lunge", sets: 3, reps: "8–12/leg", formNotes: "Step back, lower knee to 90 degrees, push through front heel." },
    { name: "Step-up", sets: 2, reps: "10/leg", formNotes: "Use stable chair/bed. Step up, drive through heel, keep core locked." },
    { name: "Calf raise", sets: 3, reps: "15–20 reps", formNotes: "Stand flat, raise onto toes, squeeze calves, lower slowly." },
    { name: "Dead bug", sets: 3, reps: "8–12/side", formNotes: "Keep lower back flat against floor. Alternate arm/leg reach." },
    { name: "Plank", sets: 3, reps: "20–40 sec", formNotes: "Elbows directly under shoulders, keep body in a straight line." }
  ],
  "Upper Body + Core": [
    { name: "Wall/incline push-up", sets: 3, reps: "8–15 reps", formNotes: "Hands shoulder-width apart, keep trunk steady, push away." },
    { name: "Knee push-up", sets: 3, reps: "6–12 reps", formNotes: "Keep body straight from head to knees, lead with chest." },
    { name: "Backpack row", sets: 3, reps: "10–15 reps", formNotes: "Hinge at hips, pull elbows to ribs, squeeze shoulder blades." },
    { name: "Reverse snow angel", sets: 3, reps: "10–15 reps", formNotes: "Lie face down, raise chest slightly, sweep arms from hips to overhead." },
    { name: "Pike push-up or shoulder raise", sets: 2, reps: "8–12 reps", formNotes: "Elevate hips into V-shape, lower head towards hands, push away." },
    { name: "Bird dog", sets: 3, reps: "8–12/side", formNotes: "Opposite arm-leg reach. Keep trunk fully stable." },
    { name: "Side plank", sets: 2, reps: "15–30 sec/side", formNotes: "Elbow under shoulder, raise hips, hold line." }
  ],
  "Full Body": [
    { name: "Squat", sets: 3, reps: "10–15 reps", formNotes: "Keep heels flat, push knees out, core engaged." },
    { name: "Backpack Romanian deadlift", sets: 3, reps: "10–15 reps", formNotes: "Hinge hips backward, slide load down shins, feel hamstring stretch." },
    { name: "Push-up variation", sets: 3, reps: "8–15 reps", formNotes: "Wall, incline, knee, or standard pushup depending on level." },
    { name: "Backpack row", sets: 3, reps: "10–15 reps", formNotes: "Hinge forward, pull weight to ribs." },
    { name: "Reverse lunge", sets: 2, reps: "8–12/leg", formNotes: "Step back, control knee descent." },
    { name: "Glute bridge", sets: 2, reps: "15 reps", formNotes: "Squeeze glutes at top." },
    { name: "Dead bug", sets: 2, reps: "10/side", formNotes: "Lying flat, press lower back down, alternate opposite reach." },
    { name: "Calf raise", sets: 2, reps: "15–20 reps", formNotes: "Raise onto toes, control descent." }
  ]
};

interface WorkoutTabProps {
  currentWeek: number;
}

export const WorkoutTab: React.FC<WorkoutTabProps> = ({ currentWeek }) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(currentWeek);
  const currentWeekConfig = WEEKS_PROGRAM.find(w => w.weekNum === selectedWeek) || WEEKS_PROGRAM[0];

  useEffect(() => {
    setSelectedWeek(currentWeek);
  }, [currentWeek]);

  // Active workout routines
  const [activeRoutine, setActiveRoutine] = useState<string>("Lower Body + Core");
  const exercises = ROUTINES[activeRoutine] || ROUTINES["Lower Body + Core"];

  // Logger state
  const [exerciseLogs, setExerciseLogs] = useState<{ [exName: string]: { reps: number[]; weights: number[] } }>({});

  const handleLogSet = (exName: string, setIdx: number, repsVal: number, weightVal: number) => {
    setExerciseLogs(prev => {
      const logs = { ...prev };
      if (!logs[exName]) {
        logs[exName] = { reps: [], weights: [] };
      }
      logs[exName].reps[setIdx] = repsVal;
      logs[exName].weights[setIdx] = weightVal;
      return logs;
    });
  };

  const submitWorkoutSession = async () => {
    const formattedLogs = [];
    for (const [exName, logData] of Object.entries(exerciseLogs)) {
      for (let i = 0; i < logData.reps.length; i++) {
        if (logData.reps[i] !== undefined) {
          formattedLogs.push({
            Week: selectedWeek,
            WorkoutName: activeRoutine,
            ExerciseName: exName,
            SetNumber: i + 1,
            Reps: logData.reps[i],
            BackpackWeightKg: logData.weights[i] || 0
          });
        }
      }
    }
    if (formattedLogs.length === 0) {
      alert("Please log at least one set before saving.");
      return;
    }
    const ok = await saveWorkoutLogs(formattedLogs);
    if (ok) {
      alert("Workout Session logged successfully to Excel sheet!");
      setExerciseLogs({});
    } else {
      alert("Saved locally! Connection with database backend is down.");
    }
  };

  // Rest Timer State
  const [restTimeLeft, setRestTimeLeft] = useState(60);
  const [restDuration, setRestDuration] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (restTimeLeft === 0 && timerRunning) {
      playAlertChime();
      setTimerRunning(false);
      setRestTimeLeft(restDuration);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, restTimeLeft]);

  // Interval Walk-Jog Engine
  const [jogActive, setJogActive] = useState(false);
  const [jogTimeLeft, setJogTimeLeft] = useState(currentWeekConfig.jogDurationSec);
  const [currentMode, setCurrentMode] = useState<"Jog" | "Walk">("Walk");
  const [currentIntervalSet, setCurrentIntervalSet] = useState(1);

  useEffect(() => {
    setJogTimeLeft(currentMode === "Jog" ? currentWeekConfig.jogDurationSec : currentWeekConfig.walkDurationSec);
  }, [currentMode, selectedWeek]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (jogActive && jogTimeLeft > 0) {
      interval = setInterval(() => {
        setJogTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (jogTimeLeft === 0 && jogActive) {
      playAlertChime();
      if (currentMode === "Walk") {
        setCurrentMode("Jog");
      } else {
        // Completed one cycle
        if (currentIntervalSet < currentWeekConfig.repeatCount) {
          setCurrentIntervalSet(prev => prev + 1);
          setCurrentMode("Walk");
        } else {
          setJogActive(false);
          alert("Walk-Jog Interval progression finished! Stellar work.");
          setCurrentIntervalSet(1);
          setCurrentMode("Walk");
        }
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [jogActive, jogTimeLeft]);

  // Mobility checklist
  const [mobilityDone, setMobilityDone] = useState<{ [key: string]: boolean }>({
    "Cat-Cow Spine Flexion (45s)": false,
    "Child's Pose Decompression (45s)": false,
    "Hip Flexor Kneeling Stretch (45s / side)": false,
    "Glute Bridge Activation Holds (30s)": false
  });

  return (
    <div className="animate-fade-in" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
      
      {/* Week Selector Dropdown */}
      <div className="card-glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>ACTIVE ENGINE</span>
          <h2 style={{ fontSize: "18px", fontWeight: "bold" }}>Progressive Phase</h2>
        </div>
        <select
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(parseInt(e.target.value))}
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid var(--border-color)",
            borderRadius: "10px",
            color: "#fff",
            padding: "8px 14px",
            fontSize: "14px",
            outline: "none",
            cursor: "pointer"
          }}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map(wk => (
            <option key={wk} value={wk} style={{ background: "var(--bg-secondary)" }}>Week {wk}</option>
          ))}
        </select>
      </div>

      {/* Routine schedule cards */}
      <div className="card-glass" style={{ padding: "14px" }}>
        <h3 style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "8px" }}>WEEKLY SCHEDULE REFERENCE</h3>
        <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "4px" }}>
          {[
            { d: "Mon", r: "Lower" },
            { d: "Tue", r: "Walking" },
            { d: "Wed", r: "Upper" },
            { d: "Thu", r: "Mobility" },
            { d: "Fri", r: "Full Body" },
            { d: "Sat", r: "Jog/Walk" },
            { d: "Sun", r: "Recovery" }
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                flex: "0 0 70px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--border-color)",
                borderRadius: "10px",
                padding: "8px 4px",
                textAlign: "center",
                fontSize: "11px"
              }}
            >
              <div style={{ fontWeight: "bold", color: "var(--accent-workout)" }}>{item.d}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "10px", marginTop: "2px" }}>{item.r}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Routine Selection Buttons */}
      <div className="grid-3">
        {["Lower Body + Core", "Upper Body + Core", "Full Body"].map(rName => (
          <button
            key={rName}
            onClick={() => setActiveRoutine(rName)}
            style={{
              padding: "10px 4px",
              borderRadius: "12px",
              border: activeRoutine === rName ? "1px solid var(--accent-workout)" : "1px solid var(--border-color)",
              background: activeRoutine === rName ? "rgba(249, 115, 22, 0.08)" : "rgba(255,255,255,0.02)",
              color: activeRoutine === rName ? "var(--accent-workout)" : "var(--text-secondary)",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            {rName.split(" ")[0] + (rName.includes("Upper") ? " Upper" : rName.includes("Lower") ? " Lower" : " Full")}
          </button>
        ))}
      </div>

      {/* Exercises Log Panel */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div>
          <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>{activeRoutine} Log</h3>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Target Phase: <strong style={{ color: "var(--accent-workout)" }}>Bodyweight Resistance</strong> (focus on progressive reps & form stability)
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {exercises.map((ex, exIdx) => (
            <div
              key={exIdx}
              style={{
                background: "rgba(0,0,0,0.15)",
                border: "1px solid var(--border-color)",
                borderRadius: "14px",
                padding: "12px"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                <span style={{ fontWeight: "bold", fontSize: "14px" }}>{ex.name}</span>
                <span style={{ fontSize: "12px", color: "var(--accent-workout)", fontWeight: "medium" }}>{ex.reps}</span>
              </div>
              <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "10px", lineHeight: "1.4" }}>
                <em>Form: {ex.formNotes}</em>
              </p>

              {/* Set logging columns */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {Array.from({ length: ex.sets }).map((_, setIdx) => {
                  const savedRep = exerciseLogs[ex.name]?.reps[setIdx] ?? "";
                  const savedWeight = exerciseLogs[ex.name]?.weights[setIdx] ?? "";
                  return (
                    <div
                      key={setIdx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: "rgba(255,255,255,0.02)",
                        padding: "6px 8px",
                        borderRadius: "8px"
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Set {setIdx + 1}</span>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input
                          type="number"
                          placeholder="Reps"
                          value={savedRep}
                          onChange={(e) => handleLogSet(ex.name, setIdx, parseInt(e.target.value) || 0, 0)}
                          style={{
                            width: "80px",
                            background: "rgba(0,0,0,0.3)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "#fff",
                            padding: "4px 8px",
                            fontSize: "12px",
                            outline: "none",
                            textAlign: "center"
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={submitWorkoutSession}
          className="btn-primary"
          style={{
            '--accent': 'var(--accent-workout)',
            width: "100%",
            marginTop: "10px"
          } as React.CSSProperties}
        >
          Save Logged Exercises
        </button>
      </div>

      {/* Rest Timer Panel */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Rest Intermission Timer</h3>
        <div style={{ display: "flex", gap: "10px" }}>
          {[45, 60, 75].map((time) => (
            <button
              key={time}
              onClick={() => {
                setRestDuration(time);
                setRestTimeLeft(time);
                setTimerRunning(false);
              }}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "10px",
                border: restDuration === time ? "1px solid var(--accent-workout)" : "1px solid var(--border-color)",
                background: restDuration === time ? "rgba(249, 115, 22, 0.1)" : "none",
                color: restDuration === time ? "var(--accent-workout)" : "var(--text-secondary)",
                fontSize: "12px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              {time}s
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifySelf: "center", justifyContent: "space-between", background: "rgba(0,0,0,0.2)", padding: "12px 20px", borderRadius: "16px", marginTop: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>REST TIMER ACTIVE</span>
            <span style={{ fontSize: "28px", fontWeight: "bold", color: "var(--accent-workout)", fontFamily: "monospace" }}>
              {Math.floor(restTimeLeft / 60)}:{(restTimeLeft % 60).toString().padStart(2, "0")}
            </span>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              style={{
                background: "var(--accent-workout)",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "42px",
                height: "42px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer"
              }}
            >
              {timerRunning ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={() => {
                setTimerRunning(false);
                setRestTimeLeft(restDuration);
              }}
              style={{
                background: "rgba(255,255,255,0.05)",
                color: "white",
                border: "1px solid var(--border-color)",
                borderRadius: "50%",
                width: "42px",
                height: "42px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer"
              }}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Jog Walk Interval Tracker */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Cardio Interval Tracker</h3>
        <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
          Week {selectedWeek} target: <strong style={{ color: "var(--accent-workout)" }}>{currentWeekConfig.walkGoalMins} mins/day</strong>. Walk-jog cycle: <strong>{currentWeekConfig.walkJogIntervals}</strong>
        </p>

        <div style={{
          background: currentMode === "Jog" ? "rgba(239, 68, 68, 0.08)" : "rgba(16, 185, 129, 0.08)",
          border: currentMode === "Jog" ? "1px solid var(--color-error)" : "1px solid var(--color-success)",
          borderRadius: "16px",
          padding: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
              INTERVAL SET {currentIntervalSet} / {currentWeekConfig.repeatCount}
            </div>
            <div style={{ fontSize: "20px", fontWeight: "bold", color: currentMode === "Jog" ? "var(--color-error)" : "var(--color-success)" }}>
              {currentMode === "Jog" ? "🏃 JOG (Pace up!)" : "🚶 WALK (Steady recovery)"}
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
              Next: {currentMode === "Walk" ? "Jog" : "Walk"}
            </div>
          </div>

          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <span style={{ fontSize: "26px", fontWeight: "bold", fontFamily: "monospace", color: "#fff" }}>
              {Math.floor(jogTimeLeft / 60)}:{(jogTimeLeft % 60).toString().padStart(2, "0")}
            </span>
            <button
              onClick={() => setJogActive(!jogActive)}
              style={{
                background: jogActive ? "rgba(255,255,255,0.05)" : "var(--text-primary)",
                color: jogActive ? "#fff" : "#000",
                border: "1px solid var(--border-color)",
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer"
              }}
            >
              {jogActive ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              onClick={() => {
                setJogActive(false);
                setJogTimeLeft(currentMode === "Jog" ? currentWeekConfig.jogDurationSec : currentWeekConfig.walkDurationSec);
              }}
              style={{
                background: "none",
                color: "var(--text-muted)",
                border: "none",
                cursor: "pointer"
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Thursday / Sunday Mobility list */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Mobility Checklist (Thu/Sun Flow)</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {Object.keys(mobilityDone).map((mKey) => (
            <label key={mKey} className="checkbox-container" style={{ '--accent': 'var(--accent-workout)', padding: "10px 14px" } as React.CSSProperties}>
              <input
                type="checkbox"
                checked={mobilityDone[mKey]}
                onChange={(e) => setMobilityDone(prev => ({ ...prev, [mKey]: e.target.checked }))}
              />
              <span className="checkbox-custom" />
              <span style={{ fontSize: "13px", color: mobilityDone[mKey] ? "var(--text-muted)" : "var(--text-primary)" }}>{mKey}</span>
            </label>
          ))}
        </div>
      </div>

    </div>
  );
};
