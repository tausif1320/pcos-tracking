from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import List, Optional
import os

from excel_engine import (
    init_db,
    get_all_data,
    save_daily_log,
    save_workout_log,
    save_weekly_review,
    EXCEL_FILE
)

app = FastAPI(title="PCOS Progress Tracker API")

# Configure CORS so the frontend Vite server can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development ease, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database spreadsheet on startup
@app.on_event("startup")
def startup_event():
    init_db()

# Request schemas
class DailyLogRequest(BaseModel):
    Date: str
    CalorieTarget: Optional[int] = 1600
    CalorieActual: Optional[int] = None
    ProteinTarget: Optional[int] = 90
    ProteinActual: Optional[int] = None
    FatTarget: Optional[int] = 55
    FatActual: Optional[int] = None
    CarbsTarget: Optional[int] = 170
    CarbsActual: Optional[int] = None
    FiberTarget: Optional[int] = 28
    FiberActual: Optional[int] = None
    WaterTarget: Optional[float] = 2.3
    WaterActual: Optional[float] = 0.0
    SleepTarget: Optional[float] = 8.0
    SleepActual: Optional[float] = None
    PostLunchWalk: Optional[int] = 0  # 0 or 1
    PostDinnerWalk: Optional[int] = 0 # 0 or 1
    RestingEnergy: Optional[int] = None # 1-10
    HungerCravings: Optional[int] = None # 1-10
    OverallMood: Optional[int] = None # 1-10
    PeriodDay: Optional[int] = None
    PeriodFlow: Optional[str] = "None"
    AcneRating: Optional[int] = None # 1-10
    PelvicDiscomfort: Optional[int] = None # 1-10

class WorkoutLogItem(BaseModel):
    Date: Optional[str] = None
    Week: int
    WorkoutName: str
    ExerciseName: str
    SetNumber: int
    Reps: int
    BackpackWeightKg: float

class WorkoutLogRequest(BaseModel):
    logs: List[WorkoutLogItem]

class WeeklyReviewRequest(BaseModel):
    Week: int
    WeightKg: Optional[float] = None
    WaistCm: Optional[float] = None
    PeriodStatus: Optional[str] = None
    ConsistencyScore: Optional[int] = None

@app.get("/api/data")
def read_data():
    try:
        return get_all_data()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch data: {str(e)}")

@app.post("/api/log/daily")
def log_daily(payload: DailyLogRequest):
    try:
        success = save_daily_log(payload.dict())
        return {"success": success}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save daily log: {str(e)}")

@app.post("/api/log/workout")
def log_workout(payload: WorkoutLogRequest):
    try:
        logs_dict = [item.dict() for item in payload.logs]
        success = save_workout_log(logs_dict)
        return {"success": success}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save workout logs: {str(e)}")

@app.post("/api/log/weekly")
def log_weekly(payload: WeeklyReviewRequest):
    try:
        success = save_weekly_review(payload.dict())
        return {"success": success}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save weekly review: {str(e)}")

@app.get("/api/export")
def export_db():
    if not os.path.exists(EXCEL_FILE):
        init_db()
    
    return FileResponse(
        path=EXCEL_FILE,
        filename="pcos_tracker_data.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
