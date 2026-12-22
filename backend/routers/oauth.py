from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse, HTMLResponse
import httpx

from config import SWIGGY_OAUTH_BASE_URL, SWIGGY_CLIENT_ID
from oauth import (
    register_oauth_client,
    build_authorization_url,
    exchange_authorization_code,
    token_store,
    clear_tokens,
    get_valid_access_token,
)

router = APIRouter(
    prefix="/api/swiggy/oauth",
    tags=["Swiggy OAuth"],
)


@router.post("/register")
async def register():
    try:
        result = await register_oauth_client()
        return {
            "registered": True,
            "client_id": result.get("client_id"),
            "message": "Copy client_id into your backend .env file.",
        }
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Swiggy registration failed: {exc.response.text}",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/start")
async def start_oauth():
    try:
        url = build_authorization_url()
        return RedirectResponse(url=url)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/callback")
async def oauth_callback(
    code: str = Query(...),
    state: str = Query(...),
):
    try:
        result = await exchange_authorization_code(code, state)

        return HTMLResponse(
            """
            <html>
              <body style="font-family:Arial;padding:40px">
                <h2>Swiggy connected successfully!</h2>
                <p>You can close this tab and return to CampusPulse.</p>
              </body>
            </html>
            """
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Swiggy token exchange failed: {exc.response.text}",
        )
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="OAuth callback failed. Check backend logs.",
        )


@router.get("/status")
async def oauth_status():
    connected = bool(token_store["access_token"])

    return {
        "connected": connected,
        "client_registered": bool(SWIGGY_CLIENT_ID),
    }


@router.post("/refresh")
async def refresh():
    try:
        await get_valid_access_token()
        return {"success": True, "message": "Token is valid or refreshed."}
    except Exception as exc:
        raise HTTPException(status_code=401, detail=str(exc))


@router.post("/logout")
async def logout():
    token = token_store["access_token"]

    if token:
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                await client.post(
                    f"{SWIGGY_OAUTH_BASE_URL}/auth/logout",
                    headers={"Authorization": f"Bearer {token}"},
                )
        except httpx.HTTPError:
            pass

    clear_tokens()
    return {"success": True, "connected": False}