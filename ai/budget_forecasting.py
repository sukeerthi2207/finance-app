from pathlib import Path

import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split


ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "expense_history.csv"


def build_features(frame: pd.DataFrame) -> pd.DataFrame:
    data = frame.copy()
    data["month"] = pd.to_datetime(data["month"])
    data["month_number"] = data["month"].dt.month
    data["quarter"] = data["month"].dt.quarter
    data["expense_lag_1"] = data["total_expense"].shift(1).bfill()
    data["expense_rolling_3"] = data["total_expense"].rolling(3).mean().bfill()
    return data


def train_model():
    data = build_features(pd.read_csv(DATASET))
    features = data[["month_number", "quarter", "student_count", "scholarship_total", "revenue_collected", "expense_lag_1", "expense_rolling_3"]]
    target = data["total_expense"]

    x_train, x_test, y_train, y_test = train_test_split(features, target, test_size=0.25, random_state=42)
    model = RandomForestRegressor(n_estimators=150, random_state=42)
    model.fit(x_train, y_train)
    predictions = model.predict(x_test)
    return model, data, mean_absolute_error(y_test, predictions)


def forecast_next_six_months():
    model, data, mae = train_model()
    last = data.iloc[-1]
    future_rows = []

    for step in range(1, 7):
        next_month = last["month"] + pd.DateOffset(months=step)
        row = {
            "month_number": next_month.month,
            "quarter": next_month.quarter,
            "student_count": int(last["student_count"] + step * 3),
            "scholarship_total": int(last["scholarship_total"] * (1 + 0.015 * step)),
            "revenue_collected": int(last["revenue_collected"] * (1 + 0.012 * step)),
            "expense_lag_1": int(last["total_expense"]),
            "expense_rolling_3": int(data["total_expense"].tail(3).mean()),
        }
        prediction = int(model.predict(pd.DataFrame([row]))[0])
        future_rows.append({"month": next_month.strftime("%Y-%m"), "predicted_expense": prediction})

    return {"mean_absolute_error": round(mae, 2), "forecast": future_rows}


if __name__ == "__main__":
    result = forecast_next_six_months()
    print("Model MAE:", result["mean_absolute_error"])
    for item in result["forecast"]:
        print(f"{item['month']}: INR {item['predicted_expense']:,}")
