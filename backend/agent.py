import os
import json
from dotenv import load_dotenv

load_dotenv()

AGENT_SCHEMA = {
    "type": "json_schema",
    "json_schema": {
        "name": "logistics_triage_response",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "recommended_action": {"type": "string"},
                "reasoning": {"type": "string"},
                "estimated_delay_minutes": {"type": "integer"},
                "confidence_score": {"type": "integer"},
                "alternative_actions": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "action": {"type": "string"},
                            "reasoning": {"type": "string"},
                            "estimated_delay_minutes": {"type": "integer"},
                        },
                        "required": ["action", "reasoning", "estimated_delay_minutes"],
                        "additionalProperties": False,
                    },
                },
                "risk_factors": {"type": "array", "items": {"type": "string"}},
            },
            "required": [
                "recommended_action",
                "reasoning",
                "estimated_delay_minutes",
                "confidence_score",
                "alternative_actions",
                "risk_factors",
            ],
            "additionalProperties": False,
        },
    },
}


def _mock_response(available_drivers: list[dict]) -> dict:
    """Returns a realistic canned response when no OpenAI key is configured."""
    closest = available_drivers[0] if available_drivers else None
    name = closest["name"] if closest else "a third-party courier"
    driver_id = closest["id"] if closest else "N/A"

    return {
        "recommended_action": f"Reassign Order #ORD-1001 to {name} ({driver_id})",
        "reasoning": (
            f"{name} is the nearest available driver, positioned 1.8 miles northeast "
            "of the exception location at the current time. With a current load of "
            f"{closest['current_load']}/{closest['capacity']} capacity, they can easily "
            "accommodate this order. Their active delivery (ORD-1002) is already heading "
            "toward a nearby destination, allowing for minimal route deviation and the "
            "fastest possible handoff."
        ),
        "estimated_delay_minutes": 22,
        "confidence_score": 87,
        "alternative_actions": [
            {
                "action": "Reassign to David Rodriguez (DRV-003)",
                "reasoning": "David has the highest vehicle capacity and is 4.2 miles west. Best option if the package requires a larger vehicle.",
                "estimated_delay_minutes": 38,
            },
            {
                "action": "Dispatch third-party gig courier",
                "reasoning": "Gig economy backup if both fleet drivers are unavailable or at capacity. Higher cost but fastest theoretical response.",
                "estimated_delay_minutes": 45,
            },
        ],
        "risk_factors": [
            "22-minute delay may breach SLA for this urgent order",
            "Customer notification should be sent immediately",
            "Sarah's current route efficiency will decrease slightly",
        ],
    }


async def run_triage_agent(
    exception_description: str,
    affected_driver: dict,
    affected_order: dict,
    available_drivers: list[dict],
) -> dict:
    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key or api_key == "your_openai_api_key_here":
        return _mock_response(available_drivers)

    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=api_key)

    driver_list = "\n".join(
        f"- {d['name']} ({d['id']}): status={d['status']}, "
        f"location=({d['coordinates']['lat']:.4f}, {d['coordinates']['lng']:.4f}), "
        f"capacity={d['capacity']}, load={d['current_load']}, vehicle={d['vehicle']}"
        for d in available_drivers
    )

    prompt = f"""EXCEPTION REPORT
Driver: {affected_driver['name']} ({affected_driver['id']})
Order: {affected_order['id']} for {affected_order['customer_name']}
Address: {affected_order['address']}
Priority: {affected_order['priority'].upper()}
Package Size: {affected_order['package_size']}
Exception: {exception_description}

AVAILABLE DRIVERS (excluding affected driver):
{driver_list}

Analyze this logistics exception and recommend the optimal recovery plan. Consider geographic proximity, driver capacity, customer SLA given order priority, and overall fleet efficiency.
"""

    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are Nash's elite Logistics Triage Agent. You analyze delivery "
                    "exceptions and recommend optimal recovery actions. Be data-driven, "
                    "prioritize customer satisfaction, and explain your reasoning clearly "
                    "to build operator trust."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        response_format=AGENT_SCHEMA,
        temperature=0.3,
    )

    return json.loads(response.choices[0].message.content)
