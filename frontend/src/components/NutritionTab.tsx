import React, { useState } from "react";
import { Flame, Star, AlertCircle, ShoppingBag, Plus } from "lucide-react";

interface Recipe {
  name: string;
  calories: number;
  protein: number;
  fiber: number;
  fats: number;
  carbs: number;
}

interface NutritionTabProps {
  currentCalActual: number;
  currentProteinActual: number;
  onAddNutrition: (calories: number, protein: number, fat: number, carbs: number, fiber: number) => void;
}

const RECIPES: { [category: string]: Recipe[] } = {
  Breakfast: [
    { name: "2 Moong Dal Chilla + Curd", calories: 280, protein: 22, fiber: 5, fats: 8, carbs: 30 },
    { name: "2 Whole Eggs + 2 Whole-wheat Bread", calories: 340, protein: 21, fiber: 4, fats: 12, carbs: 37 },
    { name: "Oats + Greek Yogurt + Berries", calories: 290, protein: 20, fiber: 7, fats: 5, carbs: 41 },
    { name: "Paneer Bhurji (100g) + 1 Roti", calories: 390, protein: 25, fiber: 4, fats: 16, carbs: 36 }
  ],
  "Lunch & Dinner": [
    { name: "150g Paneer Tikka Masala + 2 Rotis", calories: 480, protein: 27, fiber: 5, fats: 20, carbs: 48 },
    { name: "150g Grilled Chicken Breast + 1 Bowl Rice + Dal", calories: 530, protein: 44, fiber: 4, fats: 11, carbs: 63 },
    { name: "150g Stir-fry Tofu + Quinoa (1 Bowl)", calories: 420, protein: 24, fiber: 8, fats: 14, carbs: 49 },
    { name: "1 Bowl Dal Tadka + 1 Bowl Brown Rice + Salad", calories: 380, protein: 15, fiber: 9, fats: 7, carbs: 64 }
  ],
  Snacks: [
    { name: "Roasted Chana / Chickpeas (40g)", calories: 150, protein: 9, fiber: 7, fats: 2, carbs: 24 },
    { name: "Mixed Sprouts Chaat (1 Bowl)", calories: 130, protein: 8, fiber: 6, fats: 1, carbs: 22 },
    { name: "Greek Yogurt (200g) + 1 Apple", calories: 180, protein: 19, fiber: 4, fats: 2, carbs: 21 },
    { name: "2 Hard Boiled Eggs", calories: 140, protein: 13, fiber: 0, fats: 10, carbs: 0 }
  ]
};

const VEG_PROTEIN_ITEMS = [
  { name: "100g Paneer", protein: 18, calories: 260, fats: 20, carbs: 4, fiber: 0 },
  { name: "30g Soy Chunks", protein: 15, calories: 105, fats: 0.5, carbs: 10, fiber: 4 },
  { name: "200g Greek Yogurt", protein: 19, calories: 120, fats: 0.5, carbs: 8, fiber: 0 },
  { name: "100g Tofu", protein: 14, calories: 140, fats: 8, carbs: 3, fiber: 2 },
  { name: "1 Bowl Dal (150g)", protein: 8, calories: 120, fats: 2, carbs: 18, fiber: 5 },
  { name: "100g Tempeh", protein: 19, calories: 195, fats: 11, carbs: 9, fiber: 4 }
];

export const NutritionTab: React.FC<NutritionTabProps> = ({
  currentCalActual,
  currentProteinActual,
  onAddNutrition
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("Breakfast");
  const [selectedPlateSection, setSelectedPlateSection] = useState<string | null>(null);

  // Foods to limit tracker (local state)
  const [foodsToLimit, setFoodsToLimit] = useState<{ [key: string]: number }>({
    "Sugary Sodas/Juices": 0,
    "Deep Fried Snacks / Samosas": 0,
    "Refined Flour Pastries / Sweets": 0
  });

  const incrementLimitFood = (foodKey: string) => {
    setFoodsToLimit(prev => ({
      ...prev,
      [foodKey]: prev[foodKey] + 1
    }));
  };

  const handleQuickLog = (calories: number, protein: number, fat: number = 0, carbs: number = 0, fiber: number = 0) => {
    onAddNutrition(calories, protein, fat, carbs, fiber);
    // Visual feedback
    const toast = document.createElement("div");
    toast.innerText = `Logged +${calories} kcal, +${protein}g Protein!`;
    toast.style.position = "fixed";
    toast.style.bottom = "120px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.background = "rgba(16, 185, 129, 0.95)";
    toast.style.color = "white";
    toast.style.padding = "8px 16px";
    toast.style.borderRadius = "20px";
    toast.style.fontSize = "12px";
    toast.style.zIndex = "9999";
    toast.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  };

  const getPlateInfo = () => {
    switch (selectedPlateSection) {
      case "veggies":
        return {
          title: "1/2 Plate: Veggies & Salad",
          desc: "Rich in fiber, vitamins, and minerals. Slows glucose absorption, helping control insulin response and lowering gut inflammation.",
          tip: "Include spinach, broccoli, cucumbers, bell peppers, or cabbage."
        };
      case "protein":
        return {
          title: "1/4 Plate: Lean Protein",
          desc: "Critical for managing satiety, maintaining muscle mass, and balancing blood glucose curves. Helps curb sugar cravings.",
          tip: "Paneer, tofu, eggs, chicken breast, Greek yogurt, or soy chunks."
        };
      case "carbs":
        return {
          title: "1/4 Plate: High-Fiber Carbs",
          desc: "Complex carbohydrates that release glucose slowly, preventing insulin spikes that trigger androgen production.",
          tip: "Quinoa, brown rice, oats, sweet potato, or multi-grain rotis."
        };
      default:
        return {
          title: "The Visual Plate Model",
          desc: "Tap on any section of the plate diagram above to see detailed PCOS nutritional guidelines for balancing your meals.",
          tip: "Ensure every meal satisfies this 2:1:1 balance ratio."
        };
    }
  };

  const plateInfo = getPlateInfo();

  return (
    <div className="animate-fade-in" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
      
      {/* Macro Summary Dashboard */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "14px", color: "var(--text-secondary)" }}>MACROS TRACKER</h3>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "24px", fontWeight: "bold", color: "var(--accent-nutrition)" }}>
              {currentCalActual} / <span style={{ fontSize: "16px", color: "var(--text-muted)" }}>1600 kcal</span>
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>DAILY ENERGY INTAKE</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "24px", fontWeight: "bold", color: "var(--accent-workout)" }}>
              {currentProteinActual} / <span style={{ fontSize: "16px", color: "var(--text-muted)" }}>90 g</span>
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>PROTEIN TARGET STATUS</div>
          </div>
        </div>

        {/* Micro progress bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
            <span style={{ color: "var(--text-secondary)" }}>Fiber Target: 25g+</span>
            <span style={{ fontWeight: "bold" }}>{(currentProteinActual * 0.28).toFixed(0)}g</span>
          </div>
          <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px" }}>
            <div style={{
              height: "100%",
              width: `${Math.min(100, ((currentProteinActual * 0.28) / 25) * 100)}%`,
              background: "var(--accent-nutrition)",
              borderRadius: "2px"
            }} />
          </div>
        </div>
      </div>

      {/* Visual Plate SVG */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "var(--text-secondary)", alignSelf: "flex-start" }}>
          PCOS Visual Plate Model
        </h3>

        <div className="plate-svg-container">
          <svg width="200" height="200" viewBox="0 0 200 200">
            {/* Plate outer rim */}
            <circle cx="100" cy="100" r="95" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="8" />
            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="2" />
            
            {/* Left side: Vegetables & Salad (50%) */}
            <path
              d="M 100,100 L 100,10 A 90,90 0 0,0 100,190 Z"
              fill="rgba(16, 185, 129, 0.15)"
              stroke="var(--accent-nutrition)"
              strokeWidth="2.5"
              className="plate-section"
              onClick={() => setSelectedPlateSection("veggies")}
              style={{ transformOrigin: "100px 100px" }}
            />
            
            {/* Top Right: Protein (25%) */}
            <path
              d="M 100,100 L 190,100 A 90,90 0 0,0 100,10 Z"
              fill="rgba(249, 115, 22, 0.15)"
              stroke="var(--accent-workout)"
              strokeWidth="2.5"
              className="plate-section"
              onClick={() => setSelectedPlateSection("protein")}
              style={{ transformOrigin: "100px 100px" }}
            />
            
            {/* Bottom Right: High-Fiber Carbs (25%) */}
            <path
              d="M 100,100 L 100,190 A 90,90 0 0,0 190,100 Z"
              fill="rgba(6, 182, 212, 0.15)"
              stroke="var(--accent-today)"
              strokeWidth="2.5"
              className="plate-section"
              onClick={() => setSelectedPlateSection("carbs")}
              style={{ transformOrigin: "100px 100px" }}
            />

            {/* Central cap */}
            <circle cx="100" cy="100" r="10" fill="var(--bg-primary)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
          </svg>
        </div>

        {/* Dynamic plate explanation card */}
        <div style={{
          background: "rgba(0,0,0,0.2)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "12px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "6px"
        }}>
          <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "13px", fontWeight: "bold" }}>
            <Star size={14} style={{ color: "var(--color-warning)" }} />
            <span>{plateInfo.title}</span>
          </div>
          <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
            {plateInfo.desc}
          </p>
          <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "4px" }}>
            💡 <strong>Example items:</strong> {plateInfo.tip}
          </div>
        </div>
      </div>

      {/* Preset Indian Recipe Library */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>PCOS Indian Recipe Library</h3>
        
        <div className="grid-3" style={{ gap: "6px" }}>
          {Object.keys(RECIPES).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "8px",
                borderRadius: "10px",
                border: activeCategory === cat ? "1px solid var(--accent-nutrition)" : "1px solid var(--border-color)",
                background: activeCategory === cat ? "rgba(16, 185, 129, 0.08)" : "rgba(255,255,255,0.02)",
                color: activeCategory === cat ? "var(--accent-nutrition)" : "var(--text-secondary)",
                fontSize: "12px",
                fontWeight: "bold",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
          {RECIPES[activeCategory].map((recipe, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid var(--border-color)",
                borderRadius: "12px",
                padding: "10px 14px"
              }}
            >
              <div>
                <div style={{ fontSize: "13px", fontWeight: "bold" }}>{recipe.name}</div>
                <div style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "2px" }}>
                  {recipe.protein}g Protein &bull; {recipe.fiber}g Fiber &bull; {recipe.calories} kcal
                </div>
              </div>
              <button
                onClick={() => handleQuickLog(recipe.calories, recipe.protein, recipe.fats, recipe.carbs, recipe.fiber)}
                className="btn-primary"
                style={{
                  '--accent': 'var(--accent-nutrition)',
                  padding: "6px 10px",
                  borderRadius: "8px",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px"
                } as React.CSSProperties}
              >
                <Plus size={12} /> Log
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Vegetarian Protein Quick-Reference Calculator */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div>
          <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Vegetarian Protein Quick-Add</h3>
          <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Tap single items to top up your protein target</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {VEG_PROTEIN_ITEMS.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handleQuickLog(item.calories, item.protein, item.fats, item.carbs, item.fiber)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "rgba(0,0,0,0.15)",
                border: "1px solid var(--border-color)",
                borderRadius: "10px",
                padding: "8px 12px",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-nutrition)";
                e.currentTarget.style.transform = "translateX(2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-color)";
                e.currentTarget.style.transform = "none";
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: "medium" }}>{item.name}</span>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{item.calories} kcal</span>
                <span style={{ fontSize: "12px", fontWeight: "bold", color: "var(--accent-workout)" }}>+{item.protein}g P</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Foods to Limit Tracker */}
      <div className="card-glass" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <AlertCircle size={16} style={{ color: "var(--color-warning)" }} />
          <h3 style={{ fontSize: "15px", fontWeight: "bold" }}>Frequency Counter (Not Banned)</h3>
        </div>
        <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
          Acknowledge and track consumption of sugary/fried foods to support mindful moderation without guilt.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
          {Object.keys(foodsToLimit).map((food) => (
            <div
              key={food}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid var(--border-color)",
                borderRadius: "12px",
                padding: "10px 14px"
              }}
            >
              <div style={{ flex: 1, marginRight: "10px" }}>
                <div style={{ fontSize: "12px", fontWeight: "medium" }}>{food}</div>
                <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Today's count</div>
              </div>
              
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "16px", fontWeight: "bold", fontFamily: "monospace", color: foodsToLimit[food] > 0 ? "var(--color-warning)" : "var(--text-muted)" }}>
                  {foodsToLimit[food]}
                </span>
                <button
                  onClick={() => incrementLimitFood(food)}
                  className="btn-secondary"
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    fontSize: "11px"
                  }}
                >
                  Add +1
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
