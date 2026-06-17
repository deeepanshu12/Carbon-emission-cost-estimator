from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import pandas as pd # Import Pandas

app = FastAPI(title="Carbon Calculation Microservice")

# --- 1. LOAD THE DATASET ---
# Pandas reads the CSV file and stores it as a DataFrame
try:
    df = pd.read_csv("emission_factors.csv")
    print("Dataset loaded successfully! Rows:", len(df))
except FileNotFoundError:
    print("CRITICAL ERROR: emission_factors.csv not found.")
    df = pd.DataFrame(columns=["category", "emission_factor"]) # Fallback

# Shipping factors remain constants as they are formulas, not database rows
GROUND_SHIPPING_FACTOR = 0.00015
AIR_SHIPPING_FACTOR = 0.00225 

# --- 2. DATA VALIDATION MODELS ---
class CartItem(BaseModel):
    category: str
    weight_kg: float

class CheckoutPayload(BaseModel):
    items: List[CartItem]
    distance_km: float
    is_air_shipping: bool

# --- 3. THE CALCULATION ENDPOINT ---
@app.post("/calculate-emissions")
def calculate_emissions(data: CheckoutPayload):
    total_manufacturing_co2 = 0.0
    total_weight_kg = 0.0
    
    for item in data.items:
        category_name = item.category.lower()
        
        # --- PANDAS DATA LOOKUP ---
        # Search the DataFrame for the row where the category matches
        match = df[df['category'] == category_name]
        
        if not match.empty:
            # If found, extract the exact number from the 'emission_factor' column
            factor = match['emission_factor'].iloc[0]
        else:
            # If the user sends a category not in our CSV, use a default value
            factor = 10.0 
            
        item_co2 = factor * item.weight_kg
        total_manufacturing_co2 += item_co2
        total_weight_kg += item.weight_kg
        
    shipping_multiplier = AIR_SHIPPING_FACTOR if data.is_air_shipping else GROUND_SHIPPING_FACTOR
    shipping_co2 = total_weight_kg * data.distance_km * shipping_multiplier
    
    total_co2 = total_manufacturing_co2 + shipping_co2
    
    return {
        "status": "success",
        "total_co2_kg": round(total_co2, 2),
        "breakdown": {
            "manufacturing_co2": round(total_manufacturing_co2, 2),
            "shipping_co2": round(shipping_co2, 2)
        }
    }