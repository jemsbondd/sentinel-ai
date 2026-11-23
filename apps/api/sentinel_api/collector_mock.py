"""Socket-free collectors. The policy boundary accepts specific inventory fixtures only."""

import asyncio
from dataclasses import dataclass
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .collector import DEVICES, Availability, Device, SimulatedIcmpProvider

ProtocolName = Literal["icmp", "snmpv3"]
FIXTURES = {device.address: device for device in DEVICES}


class Target(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    address: str = Field(max_length=15)
    protocol: ProtocolName

    @field_validator("address")
    @classmethod
    def fixture_only(cls, address: str) -> str:
        if address not in FIXTURES:
            raise ValueError("Use an exact RFC 5737 inventory fixture address.")
        return address


class Policy(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    enabled: bool
    targets: list[Target] = Field(max_length=len(FIXTURES))

    @field_validator("targets")
    @classmethod
    def unique_addresses(cls, targets: list[Target]) -> list[Target]:
        if len({target.address for target in targets}) != len(targets):
            raise ValueError("Each address can be listed only once.")
        return targets


@dataclass(frozen=True)
class SnmpV3Profile:
    security_level: Literal["authPriv"] = "authPriv"
    authentication: Literal["SHA-256"] = "SHA-256"
    privacy: Literal["AES-128"] = "AES-128"


@dataclass(frozen=True)
class CheckResult:
    availability: Availability
    error: Literal["unreachable", "timeout"] | None


async def mock_icmp(device: Device, iteration: int) -> Availability:
    return SimulatedIcmpProvider().sample(device, iteration)


async def mock_snmpv3(
    device: Device, iteration: int, profile: SnmpV3Profile
) -> Availability:
    if profile != SnmpV3Profile():
        raise ValueError("Unsupported mock SNMPv3 profile")
    return SimulatedIcmpProvider().sample(device, iteration)


async def check(target: Target, iteration: int, *, timeout: float = 0.5) -> CheckResult:
    device = FIXTURES[target.address]
    for attempt in range(2):
        try:
            operation = (
                mock_icmp(device, iteration)
                if target.protocol == "icmp"
                else mock_snmpv3(device, iteration, SnmpV3Profile())
            )
            availability = await asyncio.wait_for(operation, timeout)
            return CheckResult(
                availability, None if availability.reachable else "unreachable"
            )
        except TimeoutError:
            if attempt == 1:
                return CheckResult(Availability(False, None), "timeout")
    raise AssertionError("Unreachable retry state")
