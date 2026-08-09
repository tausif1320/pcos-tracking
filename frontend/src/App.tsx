import { useState, useEffect } from "react";
import { fetchPCOSData, saveDailyLog } from "./api";
import type { PCOSData, DailyLog } from "./api";
import { TodayTab } from "./components/TodayTab";
import { WorkoutTab } from "./components/WorkoutTab";
import { CycleSleepTab } from "./components/CycleSleepTab";
import { TrendsTab } from "./components/TrendsTab";
import { Home, Dumbbell, Moon, BarChart3, CloudLightning, CloudCheck } from "lucide-react";

const formatLocalDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getWeekNumber = (logs: DailyLog[]) => {
  if (!logs || logs.length === 0) return 1;
  const activeLogs = logs.filter(
    (l) =>
      (l.CalorieActual !== null && l.CalorieActual > 0) ||
      (l.ProteinActual !== null && l.ProteinActual > 0) ||
      l.WaterActual > 0
  );
  if (activeLogs.length === 0) return 1;
  const dates = activeLogs.map((l) => new Date(l.Date).getTime()).filter((t) => !isNaN(t));
  if (dates.length === 0) return 1;
  const oldest = Math.min(...dates);
  const diffTime = Math.abs(new Date().getTime() - oldest);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const calculatedWeek = Math.ceil(diffDays / 7);
  return Math.min(12, Math.max(1, calculatedWeek));
};

const getStreak = (logs: DailyLog[]) => {
  if (!logs || logs.length === 0) return 0;
  const datesSet = new Set(
    logs
      .filter(
        (l) =>
          (l.CalorieActual !== null && l.CalorieActual > 0) ||
          l.WaterActual > 0 ||
          l.PostLunchWalk === 1 ||
          l.PostDinnerWalk === 1
      )
      .map((l) => l.Date)
  );
  if (datesSet.size === 0) return 0;
  let currentStreak = 0;
  const checkDate = new Date();
  let todayStr = formatLocalDate(checkDate);
  if (datesSet.has(todayStr)) {
    currentStreak++;
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const prevStr = formatLocalDate(checkDate);
      if (datesSet.has(prevStr)) {
        currentStreak++;
      } else {
        break;
      }
    }
  } else {
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = formatLocalDate(checkDate);
    if (datesSet.has(yesterdayStr)) {
      currentStreak++;
      while (true) {
        checkDate.setDate(checkDate.getDate() - 1);
        const prevStr = formatLocalDate(checkDate);
        if (datesSet.has(prevStr)) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
  }
  return currentStreak;
};

function App() {
  const [activeTab, setActiveTab] = useState<string>("today");
  const [dbData, setDbData] = useState<PCOSData>({
    daily_logs: [],
    workouts: [],
    weekly_reviews: []
  });
  
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [syncStatus, setSyncStatus] = useState<"synced" | "offline">("synced");

  const loadData = async () => {
    try {
      const data = await fetchPCOSData();
      setDbData(data);
      
      // Match today's log
      const todayStr = formatLocalDate(new Date());
      const todayEntry = data.daily_logs.find((item) => item.Date === todayStr);
      
      if (todayEntry) {
        setTodayLog(todayEntry);
      } else {
        // Create initial default log for today
        const defaults: DailyLog = {
          Date: todayStr,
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
          RestingEnergy: 5,
          HungerCravings: 5,
          OverallMood: 5,
          PeriodDay: null,
          PeriodFlow: "None",
          AcneRating: null,
          PelvicDiscomfort: null
        };
        setTodayLog(defaults);
      }
      setSyncStatus("synced");
    } catch (e) {
      console.error(e);
      setSyncStatus("offline");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogUpdated = (updatedLog: DailyLog) => {
    setTodayLog(updatedLog);
    // Also update in local dbData list so trends are accurate instantly
    setDbData((prev) => {
      const logs = [...prev.daily_logs];
      const idx = logs.findIndex((l) => l.Date === updatedLog.Date);
      if (idx >= 0) {
        logs[idx] = updatedLog;
      } else {
        logs.push(updatedLog);
      }
      return { ...prev, daily_logs: logs };
    });
  };

  const handleAddNutrition = async (calories: number, protein: number, fat: number = 0, carbs: number = 0, fiber: number = 0) => {
    if (todayLog) {
      const newCal = (todayLog.CalorieActual || 0) + calories;
      const newProt = (todayLog.ProteinActual || 0) + protein;
      const newFat = (todayLog.FatActual || 0) + fat;
      const newCarbs = (todayLog.CarbsActual || 0) + carbs;
      const newFiber = (todayLog.FiberActual || 0) + fiber;
      
      const updated = {
        ...todayLog,
        CalorieActual: newCal,
        ProteinActual: newProt,
        FatActual: newFat,
        CarbsActual: newCarbs,
        FiberActual: newFiber
      };
      
      setTodayLog(updated);
      await saveDailyLog(updated);
      
      // Update local database context
      setDbData((prev) => {
        const logs = [...prev.daily_logs];
        const idx = logs.findIndex((l) => l.Date === updated.Date);
        if (idx >= 0) {
          logs[idx] = updated;
        } else {
          logs.push(updated);
        }
        return { ...prev, daily_logs: logs };
      });
    }
  };

  // Nav colors mapping depending on active item to keep it dynamic and premium
  const getTabColor = (tabName: string) => {
    switch (tabName) {
      case "today": return "var(--accent-today)";
      case "workout": return "var(--accent-workout)";
      case "cycle": return "var(--accent-cycle)";
      case "trends": return "var(--accent-trends)";
      default: return "var(--accent-today)";
    }
  };

  const currentWeek = getWeekNumber(dbData.daily_logs);
  const streak = getStreak(dbData.daily_logs);

  return (
    <div style={{ maxWidth: "480px", margin: "0 auto", paddingBottom: "30px" }}>
      
      {/* Top Banner showing app logo and sync status */}
      <div style={{
        padding: "16px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid var(--border-color)",
        background: "var(--bg-secondary)",
        position: "sticky",
        top: 0,
        zIndex: 900
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{
            background: `linear-gradient(135deg, var(--accent-cycle), var(--accent-trends))`,
            width: "28px",
            height: "28px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            color: "#fff",
            fontSize: "14px"
          }}>🌸</span>
          <h1 style={{ fontSize: "16px", fontWeight: "bold" }}>PCOS Engine</h1>
        </div>

        {syncStatus === "synced" ? (
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "var(--color-success)" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--color-success)" }} />
            <span>Synced to Excel</span>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "var(--color-warning)" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--color-warning)" }} />
            <span>Local Cache Mode</span>
          </div>
        )}
      </div>

      {/* Primary Page Views */}
      <main style={{ minHeight: "calc(100vh - 160px)" }}>
        {activeTab === "today" && (
          <TodayTab
            initialLog={todayLog}
            onLogUpdated={handleLogUpdated}
            onNavigateToWorkout={() => setActiveTab("workout")}
            currentWeek={currentWeek}
            streak={streak}
          />
        )}
        {activeTab === "workout" && <WorkoutTab currentWeek={currentWeek} />}
        {activeTab === "cycle" && (
          <CycleSleepTab
            initialLog={todayLog}
            onLogUpdated={handleLogUpdated}
          />
        )}
        {activeTab === "trends" && (
          <TrendsTab
            dbData={dbData}
            onRefreshData={loadData}
          />
        )}
      </main>

      {/* Floating Bottom Navigation Bar */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === "today" ? "active" : ""}`}
          onClick={() => setActiveTab("today")}
          style={{ '--accent': getTabColor("today") } as React.CSSProperties}
        >
          <Home />
          <span>Today</span>
        </button>

        <button
          className={`nav-item ${activeTab === "workout" ? "active" : ""}`}
          onClick={() => setActiveTab("workout")}
          style={{ '--accent': getTabColor("workout") } as React.CSSProperties}
        >
          <Dumbbell />
          <span>Workout</span>
        </button>


        <button
          className={`nav-item ${activeTab === "cycle" ? "active" : ""}`}
          onClick={() => setActiveTab("cycle")}
          style={{ '--accent': getTabColor("cycle") } as React.CSSProperties}
        >
          <Moon />
          <span>Sleep</span>
        </button>

        <button
          className={`nav-item ${activeTab === "trends" ? "active" : ""}`}
          onClick={() => setActiveTab("trends")}
          style={{ '--accent': getTabColor("trends") } as React.CSSProperties}
        >
          <BarChart3 />
          <span>Trends</span>
        </button>
      </nav>

    </div>
  );
}

export default App;
