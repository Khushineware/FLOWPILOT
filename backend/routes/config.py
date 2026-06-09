from fastapi import APIRouter
from pydantic import BaseModel
import os

router = APIRouter(tags=["config"])

ENV_FILE = os.path.join(os.path.dirname(__file__), "../.env")

class ConfigData(BaseModel):
    openweather_key: str = ""
    twilio_token: str = ""
    twilio_sid: str = ""

@router.get("/config")
def get_config():
    return {
        "openweather_key": os.getenv("OPENWEATHER_API_KEY", ""),
        "twilio_token": os.getenv("TWILIO_AUTH_TOKEN", ""),
        "twilio_sid": os.getenv("TWILIO_ACCOUNT_SID", ""),
    }

@router.post("/config")
def save_config(data: ConfigData):
    env_content = f"""# FlowPilot Backend Environment Variables
OPENWEATHER_API_KEY={data.openweather_key}
TWILIO_ACCOUNT_SID={data.twilio_sid}
TWILIO_AUTH_TOKEN={data.twilio_token}
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
"""
    with open(ENV_FILE, "w") as f:
        f.write(env_content)
    
    # Update os.environ so it's immediately available without restart
    os.environ["OPENWEATHER_API_KEY"] = data.openweather_key
    os.environ["TWILIO_ACCOUNT_SID"] = data.twilio_sid
    os.environ["TWILIO_AUTH_TOKEN"] = data.twilio_token
    
    return {"message": "Config saved"}
