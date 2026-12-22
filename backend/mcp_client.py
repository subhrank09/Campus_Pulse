
from contextlib import asynccontextmanager
from typing import Any, Optional

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

from config import SWIGGY_MCP_URL
from oauth import get_valid_access_token


@asynccontextmanager
async def get_swiggy_session():
    token = await get_valid_access_token()

    headers = {
        "Authorization": f"Bearer {token}",
    }

    async with streamablehttp_client(
        SWIGGY_MCP_URL,
        headers=headers,
    ) as (read_stream, write_stream, _):
        async with ClientSession(
            read_stream,
            write_stream,
        ) as session:
            await session.initialize()
            yield session


async def discover_swiggy_tools():
    async with get_swiggy_session() as session:
        result = await session.list_tools()

        return [
            {
                "name": tool.name,
                "description": tool.description,
                "inputSchema": tool.inputSchema,
            }
            for tool in result.tools
        ]


async def get_swiggy_addresses():
    async with get_swiggy_session() as session:
        return await session.call_tool(
            "get_addresses",
            arguments={},
        )


async def search_swiggy_restaurants(
    query: str,
    address_id: str,
    offset: int = 0,
):
    arguments = {
        "query": query,
        "addressId": address_id,
        "offset": offset,
    }

    async with get_swiggy_session() as session:
        return await session.call_tool(
            "search_restaurants",
            arguments=arguments,
        )


async def get_restaurant_menu(
    restaurant_id: str,
    address_id: str,
    page: int = 1,
    page_size: int = 5,
):
    arguments = {
        "restaurantId": restaurant_id,
        "addressId": address_id,
        "page": page,
        "pageSize": min(max(page_size, 1), 8),
    }

    async with get_swiggy_session() as session:
        return await session.call_tool(
            "get_restaurant_menu",
            arguments=arguments,
        )


async def search_swiggy_menu(
    query: str,
    address_id: str,
    restaurant_id: Optional[str] = None,
    veg_filter: Optional[int] = None,
    offset: int = 0,
):
    arguments: dict[str, Any] = {
        "query": query,
        "addressId": address_id,
        "offset": offset,
    }

    if restaurant_id:
        arguments["restaurantIdOfAddedItem"] = restaurant_id

    if veg_filter is not None:
        arguments["vegFilter"] = veg_filter

    async with get_swiggy_session() as session:
        return await session.call_tool(
            "search_menu",
            arguments=arguments,
        )


# -------------------- LIVE SWIGGY CART --------------------

async def get_swiggy_cart(
    address_id: str,
    restaurant_name: Optional[str] = None,
):
    arguments: dict[str, Any] = {
        "addressId": address_id,
    }

    if restaurant_name:
        arguments["restaurantName"] = restaurant_name

    async with get_swiggy_session() as session:
        return await session.call_tool(
            "get_food_cart",
            arguments=arguments,
        )


async def update_swiggy_cart(
    restaurant_id: str,
    address_id: str,
    cart_items: list[dict[str, Any]],
):
    """
    cart_items must contain Swiggy menu item IDs and quantities.
    Optional customization fields are forwarded unchanged.
    """

    arguments: dict[str, Any] = {
        "restaurantId": restaurant_id,
        "addressId": address_id,
        "cartItems": cart_items,
    }

    async with get_swiggy_session() as session:
        return await session.call_tool(
            "update_food_cart",
            arguments=arguments,
        )
