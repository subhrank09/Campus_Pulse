import base64
import hashlib
import secrets
import time
from urllib.parse import urlencode

import httpx

from config import (
    SWIGGY_OAUTH_BASE_URL,
    SWIGGY_REDIRECT_URI,
    SWIGGY_CLIENT_ID,
)

# Local-development-only, single-user state.
pending_auth = {}
token_store = {
    "access_token": None,
    "refresh_token": None,
    "expires_at": 0,
}


def create_pkce_pair():
    verifier = secrets.token_urlsafe(64)

    challenge = base64.urlsafe_b64encode(
        hashlib.sha256(verifier.encode()).digest()
    ).decode().rstrip("=")

    return verifier, challenge


async def register_oauth_client():
    payload = {
        "client_name": "CampusPulse",
        "redirect_uris": [SWIGGY_REDIRECT_URI],
        "grant_types": ["authorization_code", "refresh_token"],
        "response_types": ["code"],
        "token_endpoint_auth_method": "none",
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{SWIGGY_OAUTH_BASE_URL}/auth/register",
            json=payload,
        )

        response.raise_for_status()
        data = response.json()

    client_id = data.get("client_id")

    if not client_id:
        raise RuntimeError(
            "Swiggy registration response did not contain client_id."
        )

    return data


def build_authorization_url():
    if not SWIGGY_CLIENT_ID:
        raise RuntimeError(
            "SWIGGY_CLIENT_ID is missing. Register the OAuth client first."
        )

    verifier, challenge = create_pkce_pair()
    state = secrets.token_urlsafe(32)

    pending_auth[state] = {
        "verifier": verifier,
        "created_at": time.time(),
    }

    params = {
        "response_type": "code",
        "client_id": SWIGGY_CLIENT_ID,
        "redirect_uri": SWIGGY_REDIRECT_URI,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
        "state": state,
        "scope": "mcp:tools",
    }

    return (
        f"{SWIGGY_OAUTH_BASE_URL}/auth/authorize?"
        f"{urlencode(params)}"
    )


async def exchange_authorization_code(code: str, state: str):
    auth = pending_auth.pop(state, None)

    if not auth:
        raise ValueError("Invalid or expired OAuth state.")

    if time.time() - auth["created_at"] > 600:
        raise ValueError("OAuth authorization request expired.")

    payload = {
        "grant_type": "authorization_code",
        "code": code,
        "code_verifier": auth["verifier"],
        "redirect_uri": SWIGGY_REDIRECT_URI,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{SWIGGY_OAUTH_BASE_URL}/auth/token",
            json=payload,
        )

        response.raise_for_status()
        data = response.json()

    save_tokens(data)
    return {
        "connected": True,
        "expires_in": data.get("expires_in"),
        "scope": data.get("scope"),
    }


def save_tokens(data: dict):
    access_token = data.get("access_token")
    refresh_token = data.get("refresh_token")

    if not access_token or not refresh_token:
        raise RuntimeError("Swiggy token response is incomplete.")

    token_store["access_token"] = access_token
    token_store["refresh_token"] = refresh_token
    token_store["expires_at"] = (
        time.time() + int(data.get("expires_in", 3600))
    )


async def get_valid_access_token():
    access_token = token_store["access_token"]

    if not access_token:
        raise RuntimeError("Swiggy account is not connected.")

    # Refresh proactively when 60 seconds or less remain.
    if time.time() >= token_store["expires_at"] - 60:
        refresh_token = token_store["refresh_token"]

        if not refresh_token:
            raise RuntimeError("Swiggy refresh token is unavailable.")

        payload = {
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{SWIGGY_OAUTH_BASE_URL}/auth/token",
                json=payload,
            )

            response.raise_for_status()
            data = response.json()

        save_tokens(data)
        access_token = token_store["access_token"]

    return access_token


def clear_tokens():
    token_store.update({
        "access_token": None,
        "refresh_token": None,
        "expires_at": 0,
    })