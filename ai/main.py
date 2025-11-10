from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import uvicorn

app = FastAPI(title="AquaSentinel AI")

class ScoreRequest(BaseModel):
    flow_rate: float
    tank_level: float

@app.post("/score")
async def score(req: ScoreRequest):
    # simple anomaly heuristic: high flow with steady tank level suggests leak
    flow = req.flow_rate
    lvl = req.tank_level
    # scale and compute rule
    flow_score = (flow - 6.0) / 6.0  # > 0 => above typical
    lvl_score = (50.0 - lvl) / 50.0  # lower than mid => possible draining
    s = max(0.0, 0.5 * flow_score + 0.5 * max(0.0, lvl_score))
    anomaly = s > 0.6
    return {"score": float(np.clip(s, 0.0, 1.0)), "anomaly": bool(anomaly)}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)


