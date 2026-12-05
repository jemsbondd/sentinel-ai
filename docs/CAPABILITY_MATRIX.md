# Capability matrix

States: **Implemented** (code on main path) · **Tested** (automated test in CI) · **Simulated** (works on synthetic/mock data only) · **In development** · **Planned** · **Unsupported**.
Last updated with the Enterprise UI v2 branch (`feature/enterprise-ui-v2`).

| Area | Capability | State | Notes |
|---|---|---|---|
| Identity | Local accounts, Redis sessions, httpOnly cookie | Tested | Sprint 1 |
| Identity | Organization membership, admin/viewer RBAC, tenant isolation | Tested | Enforced in API |
| Identity | Experience-mode independence from RBAC | Tested | `experience.mjs` viewer test |
| Inventory | Asset CRUD, search, filters, history | Tested | |
| Inventory | Discovery | Simulated | RFC 5737 range only |
| Topology | Simulated graph, basic interactive view | Simulated | Links come from fixtures, not LLDP/CDP |
| Topology | LLDP/CDP verified links, VLAN, React Flow workspace | Planned | Release 2 |
| Monitoring | Scheduled checks, alert lifecycle, dedup, ack, audit events | Tested / Simulated | Mock ICMP results |
| Collector | ICMP / SNMPv3 | Simulated | No network traffic, fixture addresses only |
| Collector | Real ICMP/SNMPv3, enrollment, revocation | Planned | Release 1/2 |
| UI | 3 experience modes, 8 themes, shell, palette, notifications | Tested | |
| UI | Easy / Professional / Expert dashboards on real API data | Tested | Labelled Synthetic while backend data is synthetic |
| UI | uz / en | Tested | Parity test; ru architecture ready, no translations |
| UI | One-click Markdown report | Tested | Built from caller's org data |
| UI | Custom dashboard builder, widget fullscreen, import/export | Planned | Phase D |
| UI | Persist mode per account (server-side) | Planned | Currently per-browser cookie |
| AI | Copilot panel (status, rules) | Implemented | No model connected, nothing is sent anywhere |
| AI | Gateway mock provider | Simulated | `services/ai-gateway` |
| AI | Ollama / external / hybrid routing, redaction, agents, typed tools | Planned | Release 3 |
| Metrics | CPU/RAM/storage, interface traffic, services, VPN, firewall | Planned | Shown as "Not collected" |
| Security | SIEM, log ingestion, MITRE, incidents, vulnerabilities, threat intel | Planned | Release 4; shown as inert "Planned" |
| Pentest | Scope/authorization, adapters (Nmap, ZAP, Greenbone, Nuclei, testssl.sh) | Planned | Release 4; design in ARCHITECTURE_V3 |
| DevSecOps | GitHub/GitLab, Semgrep, Trivy, Gitleaks, SBOM | Planned | Release 5 |
| Automation | Workflow engine, policy/approval engine, L1–L4 levels | Planned | Release 2–3; model in ARCHITECTURE_V3 |
| Commercial | Entitlements (Community/Professional/Business/Enterprise) | Planned | Release 5 |
| Integrations | FortiGate, Cisco, MikroTik, Sophos, Dell, Lenovo, ESXi, vCenter, Proxmox, Windows, Linux, UPS, SAN, NAS | Unsupported | None are implemented; none are presented as working |
