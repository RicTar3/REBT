import json
from functools import lru_cache
from pathlib import Path


CATALOG_PATH = Path(__file__).resolve().parent.parent / "data" / "tool-catalog.json"


@lru_cache(maxsize=1)
def load_tool_catalog():
    with CATALOG_PATH.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def get_tool_entries():
    catalog = load_tool_catalog()
    return list(catalog.get("tools", []))


@lru_cache(maxsize=1)
def get_tool_map():
    return {tool["id"]: tool for tool in get_tool_entries()}


def get_tool_entry(tool_id):
    return get_tool_map().get(tool_id)


def has_tool(tool_id):
    return get_tool_entry(tool_id) is not None


def get_public_tool_routes():
    routes = []
    for tool in get_tool_entries():
        routes.append((tool["path"], tool["id"], tool["template"]))
    return routes
