from pydantic import BaseModel
from typing import Optional
from enum import Enum


class DriverStatus(str, Enum):
    ACTIVE = "active"
    EXCEPTION = "exception"
    AVAILABLE = "available"
    OFFLINE = "offline"


class OrderStatus(str, Enum):
    IN_TRANSIT = "in_transit"
    PENDING = "pending"
    DELIVERED = "delivered"
    EXCEPTION = "exception"


class ExceptionType(str, Enum):
    FLAT_TIRE = "flat_tire"
    VEHICLE_BREAKDOWN = "vehicle_breakdown"
    ROUTE_CLOSURE = "route_closure"
    DRIVER_ILLNESS = "driver_illness"
    TRAFFIC_DELAY = "traffic_delay"


class ExceptionTriggerRequest(BaseModel):
    driver_id: str
    order_id: str
    exception_type: ExceptionType
    description: str


class ResolveRequest(BaseModel):
    action: str  # "approved" or "rejected"
