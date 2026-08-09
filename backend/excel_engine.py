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
    # DailyLogs Seed
    ws_daily = wb["DailyLogs"]
    daily_seed = [
        ["2026-08-01", "Saturday", "August", "2026", 1600, 1550, 90, 85, 55, 52, 170, 165, 28, 26, 2.3, 2.0, 8.0, 7.5, 1, 0, 7, 4, 8],
        ["2026-08-02", "Sunday", "August", "2026", 1600, 1620, 90, 92, 55, 56, 170, 175, 28, 28, 2.3, 2.3, 8.0, 8.2, 0, 1, 8, 3, 9],
        ["2026-08-03", "Monday", "August", "2026", 1600, 1480, 90, 80, 55, 48, 170, 158, 28, 22, 2.3, 2.1, 8.0, 7.0, 1, 1, 6, 5, 7],
        ["2026-08-04", "Tuesday", "August", "2026", 1600, 1590, 90, 88, 55, 53, 170, 169, 28, 27, 2.3, 2.5, 8.0, 8.0, 1, 0, 7, 3, 8],
        ["2026-08-05", "Wednesday", "August", "2026", 1600, 1510, 90, 84, 55, 50, 170, 160, 28, 25, 2.3, 2.2, 8.0, 7.8, 1, 1, 8, 4, 8],
        ["2026-08-06", "Thursday", "August", "2026", 1600, 1640, 90, 94, 55, 58, 170, 182, 28, 29, 2.3, 2.4, 8.0, 8.5, 0, 1, 9, 2, 9],
        ["2026-08-07", "Friday", "August", "2026", 1600, 1530, 90, 86, 55, 51, 170, 162, 28, 24, 2.3, 2.0, 8.0, 7.6, 1, 1, 7, 4, 7],
        ["2026-08-08", "Saturday", "August", "2026", 1600, 1450, 90, 75, 55, 45, 170, 150, 28, 21, 2.3, 2.0, 8.0, 6.8, 0, 0, 6, 6, 6],
        ["2026-08-09", "Sunday", "August", "2026", 1600, 1570, 90, 89, 55, 54, 170, 168, 28, 27, 2.3, 2.3, 8.0, 8.0, 1, 1, 8, 3, 8],
        ["2026-08-10", "Monday", "August", "2026", 1600, 1600, 90, 90, 55, 55, 170, 170, 28, 28, 2.3, 2.4, 8.0, 8.1, 1, 1, 8, 2, 9]
    ]
    for row in daily_seed:
        ws_daily.append(row)

    # Workouts Seed
    ws_workouts = wb["Workouts"]
    workouts_seed = [
        # Monday: Lower Body + Core
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Bodyweight squat", 1, 12, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Bodyweight squat", 2, 12, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Bodyweight squat", 3, 15, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Glute bridge", 1, 12, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Glute bridge", 2, 15, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Glute bridge", 3, 15, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Reverse lunge", 1, 8, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Reverse lunge", 2, 10, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Reverse lunge", 3, 10, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Step-up", 1, 10, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Step-up", 2, 10, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Calf raise", 1, 15, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Calf raise", 2, 20, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Calf raise", 3, 20, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Dead bug", 1, 8, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Dead bug", 2, 10, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Dead bug", 3, 12, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Plank", 1, 20, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Plank", 2, 30, 0],
        ["2026-08-03", "Monday", "August", "2026", 1, "Lower Body + Core", "Plank", 3, 40, 0],
        
        # Wednesday: Upper Body + Core
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Wall/incline push-up", 1, 10, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Wall/incline push-up", 2, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Wall/incline push-up", 3, 15, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Knee push-up", 1, 8, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Knee push-up", 2, 10, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Knee push-up", 3, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Backpack row", 1, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Backpack row", 2, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Backpack row", 3, 15, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Reverse snow angel", 1, 10, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Reverse snow angel", 2, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Reverse snow angel", 3, 15, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Pike push-up or shoulder raise", 1, 8, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Pike push-up or shoulder raise", 2, 10, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Bird dog", 1, 8, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Bird dog", 2, 10, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Bird dog", 3, 12, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Side plank", 1, 15, 0],
        ["2026-08-05", "Wednesday", "August", "2026", 1, "Upper Body + Core", "Side plank", 2, 25, 0]
    ]
    for row in workouts_seed:
        ws_workouts.append(row)

    # WeeklyReviews Seed
    ws_weekly = wb["WeeklyReviews"]
    weekly_seed = [
        [1, 68.2, 84.0, "On Time", 9],
        [2, 67.5, 83.2, "On Time", 8]
    ]
    for row in weekly_seed:
        ws_weekly.append(row)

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
