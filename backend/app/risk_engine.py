import math
from typing import Dict, Any

def calculate_landslide_factor_of_safety(
    slope_deg: float,
    rainfall_mm_h: float,
    soil_saturation: float = 70.0,
    soil_cohesion_kpa: float = 12.0,
    friction_angle_deg: float = 32.0,
    soil_unit_weight_kn_m3: float = 18.0,
    depth_m: float = 2.0
) -> Dict[str, Any]:
    """
    Infinite Slope Factor of Safety (FS) formulation:
    FS = (c' + (gamma - m * gamma_w) * H * cos^2(beta) * tan(phi')) / (gamma * H * sin(beta) * cos(beta))
    where:
      beta = slope angle in radians
      m = saturation height ratio [0, 1]
      gamma = total soil unit weight (kN/m^3)
      gamma_w = water unit weight (9.81 kN/m^3)
      c' = effective cohesion (kPa)
      phi' = effective internal friction angle in radians
    """
    beta = math.radians(max(5.0, min(85.0, slope_deg)))
    phi = math.radians(max(10.0, min(50.0, friction_angle_deg)))
    gamma_w = 9.81
    gamma = soil_unit_weight_kn_m3

    # Dynamic saturation adjustment based on rainfall mm/h
    effective_sat = min(100.0, max(10.0, soil_saturation + (rainfall_mm_h * 0.6)))
    m = effective_sat / 100.0

    sin_b = math.sin(beta)
    cos_b = math.cos(beta)
    tan_phi = math.tan(phi)

    # Resisting stress
    resisting = soil_cohesion_kpa + ((gamma - (m * gamma_w)) * depth_m * (cos_b ** 2) * tan_phi)
    # Driving stress
    driving = gamma * depth_m * sin_b * cos_b

    fs = max(0.2, resisting / max(driving, 0.1))

    # Convert Factor of Safety (FS) to Landslide Probability / Risk %
    # FS < 1.0 indicates active slope failure (Risk > 85%)
    # FS 1.0 - 1.25 indicates critical instability (Risk 65-85%)
    # FS 1.25 - 1.5 indicates moderate risk (Risk 40-65%)
    # FS > 1.5 indicates stable slope (Risk < 40%)
    if fs <= 0.8:
        risk_pct = 95.0
        danger_level = "Extreme"
    elif fs <= 1.0:
        risk_pct = round(85.0 + (1.0 - fs) * 50.0, 1)
        danger_level = "Extreme"
    elif fs <= 1.3:
        risk_pct = round(60.0 + (1.3 - fs) * 83.3, 1)
        danger_level = "High"
    elif fs <= 1.7:
        risk_pct = round(30.0 + (1.7 - fs) * 75.0, 1)
        danger_level = "Moderate"
    else:
        risk_pct = max(5.0, round(30.0 - (fs - 1.7) * 15.0, 1))
        danger_level = "Safe"

    risk_pct = min(99.0, max(5.0, risk_pct))
    safety_pct = round(100.0 - risk_pct, 1)

    return {
        "factor_of_safety": round(fs, 2),
        "risk_percentage": risk_pct,
        "safety_percentage": safety_pct,
        "danger_level": danger_level,
        "soil_saturation_pct": round(effective_sat, 1),
        "is_critical": fs < 1.15 or rainfall_mm_h >= 50.0
    }
