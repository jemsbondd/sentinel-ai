"""Offline discovery and monitoring contracts. Fixtures are the only source."""

from dataclasses import dataclass
from ipaddress import IPv4Address, IPv4Network, ip_network
from typing import Protocol

DEMO_NETWORK = IPv4Network("192.0.2.0/24")


@dataclass(frozen=True)
class Device:
    address: str
    name: str
    kind: str
    parent: str | None = None


DEVICES = (
    Device("192.0.2.1", "Edge router", "router"),
    Device("192.0.2.2", "Perimeter firewall", "firewall", "192.0.2.1"),
    Device("192.0.2.3", "Core switch", "switch", "192.0.2.2"),
    Device("192.0.2.4", "Application server", "server", "192.0.2.3"),
    Device("192.0.2.5", "Build VM", "vm", "192.0.2.3"),
    Device("192.0.2.6", "Lab appliance", "other", "192.0.2.3"),
)


def discover(scope: str, allowlist: str) -> tuple[Device, ...]:
    requested = ip_network(scope)
    allowed = tuple(
        ip_network(value.strip()) for value in allowlist.split(",") if value.strip()
    )
    if (
        not isinstance(requested, IPv4Network)
        or not requested.subnet_of(DEMO_NETWORK)
        or not any(
            isinstance(network, IPv4Network)
            and network.subnet_of(DEMO_NETWORK)
            and requested.subnet_of(network)
            for network in allowed
        )
    ):
        raise ValueError("Scope is outside the configured simulation allowlist.")
    return tuple(
        device for device in DEVICES if IPv4Address(device.address) in requested
    )


@dataclass(frozen=True)
class Availability:
    reachable: bool
    latency_ms: int | None


class IcmpAvailabilityProvider(Protocol):
    def sample(self, device: Device, iteration: int) -> Availability: ...


class SnmpV3Provider(Protocol):
    """Future authenticated and encrypted metadata adapter keyed by secret reference."""

    def system_name(self, device: Device, *, credential_ref: str) -> str | None: ...


class SimulatedIcmpProvider:
    def sample(self, device: Device, iteration: int) -> Availability:
        last_octet = int(device.address.rsplit(".", 1)[1])
        reachable = (last_octet + iteration) % 5 != 0
        return Availability(reachable, 2 + last_octet if reachable else None)
