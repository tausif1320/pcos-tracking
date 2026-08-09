import os
from openpyxl import Workbook, load_workbook
import pandas as pd
from datetime import datetime

EXCEL_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "pcos_tracker_data.xlsx")

HEADERS = {
    "DailyLogs": [
        "Date", "Day", "Month", "Year", "CalorieTarget", "CalorieActual", "ProteinTarget", "ProteinActual",
        "FatTarget", "FatActual", "CarbsTarget", "CarbsActual", "FiberTarget", "FiberActual",
        "WaterTarget", "WaterActual", "SleepTarget", "SleepActual", "PostLunchWalk",
        "PostDinnerWalk", "RestingEnergy", "HungerCravings", "OverallMood"
    ],
    "Workouts": [
        "Date", "Day", "Month", "Year", "Week", "WorkoutName", "ExerciseName", "SetNumber", "Reps", "BackpackWeightKg"
    ],
    "WeeklyReviews": [
        "Week", "WeightKg", "WaistCm", "PeriodStatus", "ConsistencyScore"
    ]
}

def get_date_parts(date_str):
    try:
        dt = datetime.strptime(date_str[:10], "%Y-%m-%d")
        return {
            "Day": dt.strftime("%A"),
            "Month": dt.strftime("%B"),
            "Year": str(dt.year)
        }
    except Exception:
        return {"Day": "", "Month": "", "Year": ""}

def seed_initial_data(wb):
    """
    Seed initial historical data matching the exact macro and bodyweight workout setup with Day, Month, and Year labels.
    """
    pass

def init_db():
    if not os.path.exists(EXCEL_FILE):
        wb = Workbook()
        ws_daily = wb.active
        ws_daily.title = "DailyLogs"
        ws_daily.append(HEADERS["DailyLogs"])
        
        ws_workouts = wb.create_sheet(title="Workouts")
        ws_workouts.append(HEADERS["Workouts"])
        
        ws_weekly = wb.create_sheet(title="WeeklyReviews")
        ws_weekly.append(HEADERS["WeeklyReviews"])
        
        seed_initial_data(wb)
        wb.save(EXCEL_FILE)
        print(f"Initialized database file with seed data at: {EXCEL_FILE}")
    else:
        wb = load_workbook(EXCEL_FILE)
        save_needed = False
        for sheet_name, headers in HEADERS.items():
            if sheet_name not in wb.sheetnames:
                ws = wb.create_sheet(title=sheet_name)
                ws.append(headers)
                save_needed = True
            else:
                ws = wb[sheet_name]
                if ws.max_row == 0 or (ws.max_row == 1 and ws.cell(1, 1).value is None):
                    ws.append(headers)
                    save_needed = True
        if save_needed:
            wb.save(EXCEL_FILE)

def get_all_data():
    init_db()
    data = {
        "daily_logs": [],
        "workouts": [],
        "weekly_reviews": []
    }
    
    try:
        df_daily = pd.read_excel(EXCEL_FILE, sheet_name="DailyLogs")
        df_daily = df_daily.where(pd.notnull(df_daily), None)
        if "Date" in df_daily.columns:
            df_daily["Date"] = df_daily["Date"].apply(lambda x: str(x)[:10] if x is not None else "")
        data["daily_logs"] = df_daily.to_dict(orient="records")
        
        df_workouts = pd.read_excel(EXCEL_FILE, sheet_name="Workouts")
        df_workouts = df_workouts.where(pd.notnull(df_workouts), None)
        if "Date" in df_workouts.columns:
            df_workouts["Date"] = df_workouts["Date"].apply(lambda x: str(x)[:10] if x is not None else "")
        data["workouts"] = df_workouts.to_dict(orient="records")
        
        df_weekly = pd.read_excel(EXCEL_FILE, sheet_name="WeeklyReviews")
        df_weekly = df_weekly.where(pd.notnull(df_weekly), None)
        data["weekly_reviews"] = df_weekly.to_dict(orient="records")
        
    except Exception as e:
        print(f"Error reading excel database: {e}")
        
    return data

def save_daily_log(log_dict):
    init_db()
    wb = load_workbook(EXCEL_FILE)
    ws = wb["DailyLogs"]
    
    date_val = log_dict.get("Date")
    if not date_val:
        date_val = datetime.now().strftime("%Y-%m-%d")
    else:
        date_val = str(date_val)[:10]
        
    date_parts = get_date_parts(date_val)
    headers = HEADERS["DailyLogs"]
    row_to_update = None
    
    for row in range(2, ws.max_row + 1):
        cell_val = ws.cell(row=row, column=1).value
        if cell_val is not None:
            cell_str = str(cell_val)[:10]
            if cell_str == date_val:
                row_to_update = row
                break
                
    if row_to_update is None:
        row_to_update = ws.max_row + 1
        
    ws.cell(row=row_to_update, column=1, value=date_val)
    ws.cell(row=row_to_update, column=2, value=date_parts["Day"])
    ws.cell(row=row_to_update, column=3, value=date_parts["Month"])
    ws.cell(row=row_to_update, column=4, value=date_parts["Year"])
    
    for idx, header in enumerate(headers[4:], start=5):
        val = log_dict.get(header)
        ws.cell(row=row_to_update, column=idx, value=val)
        
    wb.save(EXCEL_FILE)
    return True

def save_workout_log(workout_logs):
    init_db()
    wb = load_workbook(EXCEL_FILE)
    ws = wb["Workouts"]
    
    for log in workout_logs:
        date_val = log.get("Date") or datetime.now().strftime("%Y-%m-%d")
        date_str = str(date_val)[:10]
        date_parts = get_date_parts(date_str)
        
        row_values = [
            date_str,
            date_parts["Day"],
            date_parts["Month"],
            date_parts["Year"],
            log.get("Week"),
            log.get("WorkoutName"),
            log.get("ExerciseName"),
            log.get("SetNumber"),
            log.get("Reps"),
            log.get("BackpackWeightKg")
        ]
        ws.append(row_values)
        
    wb.save(EXCEL_FILE)
    return True

def save_weekly_review(review_dict):
    init_db()
    wb = load_workbook(EXCEL_FILE)
    ws = wb["WeeklyReviews"]
    
    week_val = review_dict.get("Week")
    headers = HEADERS["WeeklyReviews"]
    row_to_update = None
    
    for row in range(2, ws.max_row + 1):
        cell_val = ws.cell(row=row, column=1).value
        if cell_val == week_val:
            row_to_update = row
            break
            
    if row_to_update is None:
        row_to_update = ws.max_row + 1
        
    ws.cell(row=row_to_update, column=1, value=week_val)
    for idx, header in enumerate(headers[1:], start=2):
        val = review_dict.get(header)
        ws.cell(row=row_to_update, column=idx, value=val)
        
    wb.save(EXCEL_FILE)
    return True
