import uuid
import copy
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import ExceptionTriggerRequest, ResolveRequest
from mock_data import get_initial_state
from agent import run_triage_agent

app = FastAPI(title="Nash Logistics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_state = get_initial_state()
_events: dict[str, dict] = {}


@app.get("/api/state")
async def get_state():
    return {
        "drivers": list(_state["drivers"].values()),
        "orders": list(_state["orders"].values()),
        "events": list(_events.values()),
    }


@app.post("/api/exception/trigger")
async def trigger_exception(request: ExceptionTriggerRequest):
    if request.driver_id not in _state["drivers"]:
        raise HTTPException(status_code=404, detail="Driver not found")
    if request.order_id not in _state["orders"]:
        raise HTTPException(status_code=404, detail="Order not found")

    affected_driver = _state["drivers"][request.driver_id]
    affected_order = _state["orders"][request.order_id]

    _state["drivers"][request.driver_id]["status"] = "exception"
    _state["orders"][request.order_id]["status"] = "exception"

    available = [
        d
        for d in _state["drivers"].values()
        if d["id"] != request.driver_id and d["status"] == "active"
    ]

    agent_response = await run_triage_agent(
        request.description,
        affected_driver,
        affected_order,
        available,
    )

    event = {
        "id": str(uuid.uuid4()),
        "driver_id": request.driver_id,
        "order_id": request.order_id,
        "exception_type": request.exception_type,
        "description": request.description,
        "agent_response": agent_response,
        "status": "pending",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    _events[event["id"]] = event
    return event


@app.post("/api/exception/{event_id}/resolve")
async def resolve_exception(event_id: str, request: ResolveRequest):
    if event_id not in _events:
        raise HTTPException(status_code=404, detail="Event not found")

    action = request.action
    if action not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="action must be 'approved' or 'rejected'")

    event = _events[event_id]
    event["status"] = action

    if action == "approved" and event.get("agent_response"):
        rec = event["agent_response"]["recommended_action"]
        for driver in _state["drivers"].values():
            if driver["name"] in rec:
                old_driver_id = event["driver_id"]
                order_id = event["order_id"]
                _state["orders"][order_id]["assigned_driver_id"] = driver["id"]
                _state["orders"][order_id]["status"] = "in_transit"
                _state["drivers"][old_driver_id]["assigned_order_id"] = None
                driver["assigned_order_id"] = order_id
                break

    return event


@app.post("/api/reset")
async def reset_state():
    global _state, _events
    _state = get_initial_state()
    _events = {}
    return {"status": "reset"}
