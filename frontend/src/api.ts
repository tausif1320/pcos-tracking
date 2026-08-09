const API_BASE = "https://pcos-backend-tbib.onrender.com/api";

export function getLocalDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface DailyLog {
  Date: string;
  CalorieTarget: number;
  CalorieActual: number | null;
  ProteinTarget: number;
  ProteinActual: number | null;
  FatTarget: number;
  FatActual: number | null;
  CarbsTarget: number;
  CarbsActual: number | null;
  FiberTarget: number;
  FiberActual: number | null;
  WaterTarget: number;
  WaterActual: number;
  SleepTarget: number;
  SleepActual: number | null;
  PostLunchWalk: number;
  PostDinnerWalk: number;
  RestingEnergy: number | null;
  HungerCravings: number | null;
  OverallMood: number | null;
  PeriodDay: number | null;
  PeriodFlow: string;
  AcneRating: number | null;
  PelvicDiscomfort: number | null;
}

export interface WorkoutLog {
  Date: string;
  Week: number;
  WorkoutName: string;
  ExerciseName: string;
  SetNumber: number;
  Reps: number;
  BackpackWeightKg: number;
}

export interface WeeklyReview {
  Week: number;
  WeightKg: number | null;
  WaistCm: number | null;
  PeriodStatus: string | null;
  ConsistencyScore: number | null;
}

export interface PCOSData {
  daily_logs: DailyLog[];
  workouts: WorkoutLog[];
  weekly_reviews: WeeklyReview[];
}

export async function fetchPCOSData(): Promise<PCOSData> {
  try {
    const res = await fetch(`${API_BASE}/data`);
    if (!res.ok) throw new Error("Server responded with error status");
    return await res.json();
  } catch (error) {
    console.warn("Backend API not reachable. Using mock/local cache.", error);
    // Return empty fallback or try to read from localStorage
    const cached = localStorage.getItem("pcos_cached_data");
    if (cached) return JSON.parse(cached);
    return { daily_logs: [], workouts: [], weekly_reviews: [] };
  }
}

export async function saveDailyLog(log: Partial<DailyLog>): Promise<boolean> {
  // Save locally first
  const cachedDataStr = localStorage.getItem("pcos_cached_data");
  const pcosData: PCOSData = cachedDataStr ? JSON.parse(cachedDataStr) : { daily_logs: [], workouts: [], weekly_reviews: [] };
  
  const dateStr = log.Date || getLocalDateString();
  const fullLog = {
    Date: dateStr,
    CalorieTarget: log.CalorieTarget ?? 1600,
    CalorieActual: log.CalorieActual ?? null,
    ProteinTarget: log.ProteinTarget ?? 90,
    ProteinActual: log.ProteinActual ?? null,
    FatTarget: log.FatTarget ?? 55,
    FatActual: log.FatActual ?? null,
    CarbsTarget: log.CarbsTarget ?? 170,
    CarbsActual: log.CarbsActual ?? null,
    FiberTarget: log.FiberTarget ?? 28,
    FiberActual: log.FiberActual ?? null,
    WaterTarget: log.WaterTarget ?? 2.3,
    WaterActual: log.WaterActual ?? 0,
    SleepTarget: log.SleepTarget ?? 8.0,
    SleepActual: log.SleepActual ?? null,
    PostLunchWalk: log.PostLunchWalk ?? 0,
    PostDinnerWalk: log.PostDinnerWalk ?? 0,
    RestingEnergy: log.RestingEnergy ?? null,
    HungerCravings: log.HungerCravings ?? null,
    OverallMood: log.OverallMood ?? null,
    PeriodDay: log.PeriodDay ?? null,
    PeriodFlow: log.PeriodFlow ?? "None",
    AcneRating: log.AcneRating ?? null,
    PelvicDiscomfort: log.PelvicDiscomfort ?? null,
    ...log
  };

  const existingIdx = pcosData.daily_logs.findIndex(item => item.Date === dateStr);
  if (existingIdx >= 0) {
    pcosData.daily_logs[existingIdx] = { ...pcosData.daily_logs[existingIdx], ...fullLog };
  } else {
    pcosData.daily_logs.push(fullLog);
  }
  localStorage.setItem("pcos_cached_data", JSON.stringify(pcosData));

  try {
    const res = await fetch(`${API_BASE}/log/daily`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullLog),
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to sync daily log with backend", error);
    return false;
  }
}

export async function saveWorkoutLogs(logs: Omit<WorkoutLog, "Date">[]): Promise<boolean> {
  const dateStr = getLocalDateString();
  const logsWithDate = logs.map(l => ({ ...l, Date: dateStr }));
  
  const cachedDataStr = localStorage.getItem("pcos_cached_data");
  const pcosData: PCOSData = cachedDataStr ? JSON.parse(cachedDataStr) : { daily_logs: [], workouts: [], weekly_reviews: [] };
  
  pcosData.workouts.push(...(logsWithDate as WorkoutLog[]));
  localStorage.setItem("pcos_cached_data", JSON.stringify(pcosData));

  try {
    const res = await fetch(`${API_BASE}/log/workout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logs: logsWithDate }),
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to sync workouts with backend", error);
    return false;
  }
}

export async function saveWeeklyReview(review: WeeklyReview): Promise<boolean> {
  const cachedDataStr = localStorage.getItem("pcos_cached_data");
  const pcosData: PCOSData = cachedDataStr ? JSON.parse(cachedDataStr) : { daily_logs: [], workouts: [], weekly_reviews: [] };
  
  const existingIdx = pcosData.weekly_reviews.findIndex(item => item.Week === review.Week);
  if (existingIdx >= 0) {
    pcosData.weekly_reviews[existingIdx] = review;
  } else {
    pcosData.weekly_reviews.push(review);
  }
  localStorage.setItem("pcos_cached_data", JSON.stringify(pcosData));

  try {
    const res = await fetch(`${API_BASE}/log/weekly`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(review),
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to sync weekly review with backend", error);
    return false;
  }
}

export const EXPORT_URL = `${API_BASE}/export`;
