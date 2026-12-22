
import logging
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from oauth import token_store
from mcp_client import (
    discover_swiggy_tools,
    get_swiggy_addresses,
    search_swiggy_restaurants,
    get_restaurant_menu,
    search_swiggy_menu,
    get_swiggy_cart,
    update_swiggy_cart,
)

logger = logging.getLogger("swiggy")

router = APIRouter(
    prefix="/api/swiggy",
    tags=["Swiggy MCP"],
)


# -------------------- REQUEST MODELS --------------------

class CartUpdateRequest(BaseModel):
    restaurant_id: str = Field(min_length=1)
    address_id: str = Field(min_length=1)
    cart_items: list[dict[str, Any]]


# -------------------- HELPERS --------------------

def check_token():
    if not token_store.get("access_token"):
        raise HTTPException(
            status_code=401,
            detail="Connect your Swiggy account through OAuth first.",
        )


def mcp_data(result):
    if getattr(result, "isError", False):
        logger.error("Swiggy MCP returned an error: %s", result)
        raise HTTPException(
            status_code=502,
            detail="Swiggy MCP reported an error. Check backend logs.",
        )

    data = getattr(result, "structuredContent", None)

    if data is None:
        logger.warning(
            "MCP response had no structuredContent. Result: %s",
            result,
        )

    return data


# -------------------- STATUS --------------------

@router.get("/status")
async def status():
    return {
        "connected": bool(token_store.get("access_token"))
    }


# -------------------- TOOL DISCOVERY --------------------

@router.get("/tools")
async def tools():
    check_token()

    try:
        result = await discover_swiggy_tools()

        return {
            "success": True,
            "count": len(result),
            "tools": result,
        }

    except Exception as exc:
        logger.exception("Swiggy tool discovery failed")
        raise HTTPException(
            status_code=502,
            detail=f"Swiggy tool discovery failed: {type(exc).__name__}",
        )


# -------------------- ADDRESSES --------------------

@router.get("/addresses")
async def addresses():
    check_token()

    try:
        logger.info("Fetching saved Swiggy addresses")

        result = await get_swiggy_addresses()
        data = mcp_data(result)

        return {
            "success": True,
            "data": data,
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Swiggy address lookup failed")
        raise HTTPException(
            status_code=502,
            detail=f"Could not fetch addresses: {type(exc).__name__}",
        )


# -------------------- RESTAURANT SEARCH --------------------

@router.get("/restaurants")
async def restaurants(
    query: str = Query(min_length=1),
    address_id: str = Query(min_length=1),
    offset: int = Query(default=0, ge=0),
):
    check_token()

    try:
        result = await search_swiggy_restaurants(
            query=query,
            address_id=address_id,
            offset=offset,
        )

        return {
            "success": True,
            "data": mcp_data(result),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Restaurant search failed")
        raise HTTPException(
            status_code=502,
            detail=f"Restaurant search failed: {type(exc).__name__}",
        )


# -------------------- RESTAURANT MENU --------------------

@router.get("/restaurants/{restaurant_id}/menu")
async def restaurant_menu(
    restaurant_id: str,
    address_id: str = Query(min_length=1),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=5, ge=1, le=8),
):
    check_token()

    try:
        result = await get_restaurant_menu(
            restaurant_id=restaurant_id,
            address_id=address_id,
            page=page,
            page_size=page_size,
        )

        return {
            "success": True,
            "data": mcp_data(result),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Restaurant menu lookup failed")
        raise HTTPException(
            status_code=502,
            detail=f"Could not fetch restaurant menu: {type(exc).__name__}",
        )


# -------------------- MENU SEARCH --------------------

@router.get("/menu/search")
async def menu_search(
    query: str = Query(min_length=1),
    address_id: str = Query(min_length=1),
    restaurant_id: Optional[str] = Query(default=None),
    veg_filter: Optional[int] = Query(default=None, ge=0, le=1),
    offset: int = Query(default=0, ge=0),
):
    check_token()

    try:
        result = await search_swiggy_menu(
            query=query,
            address_id=address_id,
            restaurant_id=restaurant_id,
            veg_filter=veg_filter,
            offset=offset,
        )

        return {
            "success": True,
            "data": mcp_data(result),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Menu item search failed")
        raise HTTPException(
            status_code=502,
            detail=f"Could not search menu items: {type(exc).__name__}",
        )


# -------------------- GET LIVE CART --------------------

@router.get("/cart")
async def cart(
    address_id: str = Query(min_length=1),
    restaurant_name: Optional[str] = Query(default=None),
):
    check_token()

    try:
        result = await get_swiggy_cart(
            address_id=address_id,
            restaurant_name=restaurant_name,
        )

        return {
            "success": True,
            "data": mcp_data(result),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Swiggy cart retrieval failed")
        raise HTTPException(
            status_code=502,
            detail=f"Could not retrieve cart: {type(exc).__name__}",
        )


# -------------------- UPDATE LIVE CART --------------------

@router.post("/cart")
async def update_cart(payload: CartUpdateRequest):
    check_token()

    if not payload.restaurant_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Restaurant ID is required.",
        )

    if not payload.address_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Delivery address ID is required.",
        )

    if not payload.cart_items:
        raise HTTPException(
            status_code=400,
            detail="Cart must contain at least one item.",
        )

    for item in payload.cart_items:
        if not isinstance(item, dict):
            raise HTTPException(
                status_code=400,
                detail="Each cart item must be an object.",
            )

        menu_item_id = item.get("menu_item_id")
        quantity = item.get("quantity")

        if not isinstance(menu_item_id, str) or not menu_item_id.strip():
            raise HTTPException(
                status_code=400,
                detail="Every cart item requires a valid menu_item_id.",
            )

        if (
            not isinstance(quantity, int)
            or isinstance(quantity, bool)
            or quantity < 1
        ):
            raise HTTPException(
                status_code=400,
                detail="Cart item quantity must be a positive integer.",
            )

    try:
        result = await update_swiggy_cart(
            restaurant_id=payload.restaurant_id.strip(),
            address_id=payload.address_id.strip(),
            cart_items=payload.cart_items,
        )

        return {
            "success": True,
            "data": mcp_data(result),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("Swiggy cart update failed")
        raise HTTPException(
            status_code=502,
            detail=f"Could not update cart: {type(exc).__name__}",
        )
