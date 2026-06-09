"""
FlowPilot — Train delay prediction model.
Run: cd backend && ./venv/bin/python ml/train.py
"""
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import cross_val_score, GridSearchCV
import pickle
import os

DATA_PATH = os.path.join(os.path.dirname(__file__), "data/shipments.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")


def train():
    df = pd.read_csv(DATA_PATH)
    print(f"📦 Loaded {len(df)} training samples")

    X = df[["distance_km", "weather_code", "traffic_code", "vehicle_code"]]
    y = df["delayed"]

    # Initialize model
    gbc = GradientBoostingClassifier(random_state=42)

    # Hyperparameter tuning using GridSearchCV
    param_grid = {
        'n_estimators': [100, 200, 300],
        'max_depth': [3, 4, 5],
        'learning_rate': [0.05, 0.1, 0.2]
    }
    
    print("🔍 Running GridSearchCV for hyperparameter tuning...")
    grid_search = GridSearchCV(gbc, param_grid, cv=5, scoring="accuracy", n_jobs=-1)
    grid_search.fit(X, y)
    
    best_model = grid_search.best_estimator_
    print(f"🎯 Best Parameters: {grid_search.best_params_}")

    # Cross-validation score
    scores = cross_val_score(best_model, X, y, cv=5, scoring="accuracy")
    print(f"📊 Cross-val accuracy: {scores.mean():.2%} (±{scores.std():.2%})")

    # Feature Importance
    importances = best_model.feature_importances_
    print("\n🧠 Feature Importances:")
    for feature, imp in zip(X.columns, importances):
        print(f"   - {feature}: {imp:.2%}")

    # Save best model
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(best_model, f)

    print(f"\n✅ Model saved to {MODEL_PATH}")
    print(f"   Features: {list(X.columns)}")
    print(f"   Classes: {list(best_model.classes_)}")

    # Quick test
    test_input = [[300, 3, 3, 0]]  # 300km, Rain, High traffic, Truck
    prob = best_model.predict_proba(test_input)[0][1]
    print(f"   Test (300km/Rain/High/Truck): {prob:.0%} delay probability\n")


if __name__ == "__main__":
    train()
