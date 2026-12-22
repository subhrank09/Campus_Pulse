import os
from dotenv import load_dotenv

load_dotenv()

SWIGGY_MCP_URL = os.getenv(
    "SWIGGY_MCP_URL",
    "https://mcp.swiggy.com/food"
)

SWIGGY_OAUTH_BASE_URL = os.getenv(
    "SWIGGY_OAUTH_BASE_URL",
    "https://mcp.swiggy.com"
)

SWIGGY_CLIENT_ID = os.getenv("SWIGGY_CLIENT_ID", "").strip()

SWIGGY_REDIRECT_URI = os.getenv(
    "SWIGGY_REDIRECT_URI",
    "http://localhost:8000/api/swiggy/oauth/callback"
)

FRONTEND_ORIGIN = os.getenv(
    "FRONTEND_ORIGIN",
    "http://localhost:3000"
)