"""A curated subset of MITRE ATT&CK Enterprise (tactics and techniques), used to tag incidents and
playbooks and to show coverage. ATT&CK is a registered trademark of The MITRE Corporation; the IDs and
names are reproduced under its terms of use (https://attack.mitre.org/resources/legal-and-branding/)."""

import re

TACTICS: tuple[tuple[str, str], ...] = (
    ("TA0043", "Reconnaissance"),
    ("TA0042", "Resource Development"),
    ("TA0001", "Initial Access"),
    ("TA0002", "Execution"),
    ("TA0003", "Persistence"),
    ("TA0004", "Privilege Escalation"),
    ("TA0005", "Defense Evasion"),
    ("TA0006", "Credential Access"),
    ("TA0007", "Discovery"),
    ("TA0008", "Lateral Movement"),
    ("TA0009", "Collection"),
    ("TA0011", "Command and Control"),
    ("TA0010", "Exfiltration"),
    ("TA0040", "Impact"),
)

# technique id -> (name, tactic ids)
TECHNIQUES: dict[str, tuple[str, tuple[str, ...]]] = {
    "T1595": ("Active Scanning", ("TA0043",)),
    "T1592": ("Gather Victim Host Information", ("TA0043",)),
    "T1589": ("Gather Victim Identity Information", ("TA0043",)),
    "T1598": ("Phishing for Information", ("TA0043",)),
    "T1583": ("Acquire Infrastructure", ("TA0042",)),
    "T1586": ("Compromise Accounts", ("TA0042",)),
    "T1588": ("Obtain Capabilities", ("TA0042",)),
    "T1566": ("Phishing", ("TA0001",)),
    "T1190": ("Exploit Public-Facing Application", ("TA0001",)),
    "T1133": ("External Remote Services", ("TA0001", "TA0003")),
    "T1078": ("Valid Accounts", ("TA0001", "TA0003", "TA0004", "TA0005")),
    "T1189": ("Drive-by Compromise", ("TA0001",)),
    "T1195": ("Supply Chain Compromise", ("TA0001",)),
    "T1200": ("Hardware Additions", ("TA0001",)),
    "T1091": ("Replication Through Removable Media", ("TA0001", "TA0008")),
    "T1059": ("Command and Scripting Interpreter", ("TA0002",)),
    "T1204": ("User Execution", ("TA0002",)),
    "T1053": ("Scheduled Task/Job", ("TA0002", "TA0003", "TA0004")),
    "T1047": ("Windows Management Instrumentation", ("TA0002",)),
    "T1203": ("Exploitation for Client Execution", ("TA0002",)),
    "T1569": ("System Services", ("TA0002",)),
    "T1547": ("Boot or Logon Autostart Execution", ("TA0003", "TA0004")),
    "T1136": ("Create Account", ("TA0003",)),
    "T1098": ("Account Manipulation", ("TA0003", "TA0004")),
    "T1505": ("Server Software Component", ("TA0003",)),
    "T1543": ("Create or Modify System Process", ("TA0003", "TA0004")),
    "T1068": ("Exploitation for Privilege Escalation", ("TA0004",)),
    "T1548": ("Abuse Elevation Control Mechanism", ("TA0004", "TA0005")),
    "T1055": ("Process Injection", ("TA0004", "TA0005")),
    "T1134": ("Access Token Manipulation", ("TA0004", "TA0005")),
    "T1562": ("Impair Defenses", ("TA0005",)),
    "T1070": ("Indicator Removal", ("TA0005",)),
    "T1027": ("Obfuscated Files or Information", ("TA0005",)),
    "T1036": ("Masquerading", ("TA0005",)),
    "T1112": ("Modify Registry", ("TA0005",)),
    "T1218": ("System Binary Proxy Execution", ("TA0005",)),
    "T1110": ("Brute Force", ("TA0006",)),
    "T1003": ("OS Credential Dumping", ("TA0006",)),
    "T1555": ("Credentials from Password Stores", ("TA0006",)),
    "T1557": ("Adversary-in-the-Middle", ("TA0006", "TA0009")),
    "T1056": ("Input Capture", ("TA0006", "TA0009")),
    "T1552": ("Unsecured Credentials", ("TA0006",)),
    "T1046": ("Network Service Discovery", ("TA0007",)),
    "T1018": ("Remote System Discovery", ("TA0007",)),
    "T1082": ("System Information Discovery", ("TA0007",)),
    "T1087": ("Account Discovery", ("TA0007",)),
    "T1083": ("File and Directory Discovery", ("TA0007",)),
    "T1135": ("Network Share Discovery", ("TA0007",)),
    "T1021": ("Remote Services", ("TA0008",)),
    "T1570": ("Lateral Tool Transfer", ("TA0008",)),
    "T1210": ("Exploitation of Remote Services", ("TA0008",)),
    "T1534": ("Internal Spearphishing", ("TA0008",)),
    "T1005": ("Data from Local System", ("TA0009",)),
    "T1039": ("Data from Network Shared Drive", ("TA0009",)),
    "T1114": ("Email Collection", ("TA0009",)),
    "T1560": ("Archive Collected Data", ("TA0009",)),
    "T1113": ("Screen Capture", ("TA0009",)),
    "T1071": ("Application Layer Protocol", ("TA0011",)),
    "T1105": ("Ingress Tool Transfer", ("TA0011",)),
    "T1572": ("Protocol Tunneling", ("TA0011",)),
    "T1090": ("Proxy", ("TA0011",)),
    "T1219": ("Remote Access Software", ("TA0011",)),
    "T1568": ("Dynamic Resolution", ("TA0011",)),
    "T1041": ("Exfiltration Over C2 Channel", ("TA0010",)),
    "T1567": ("Exfiltration Over Web Service", ("TA0010",)),
    "T1048": ("Exfiltration Over Alternative Protocol", ("TA0010",)),
    "T1052": ("Exfiltration Over Physical Medium", ("TA0010",)),
    "T1486": ("Data Encrypted for Impact", ("TA0040",)),
    "T1490": ("Inhibit System Recovery", ("TA0040",)),
    "T1489": ("Service Stop", ("TA0040",)),
    "T1498": ("Network Denial of Service", ("TA0040",)),
    "T1499": ("Endpoint Denial of Service", ("TA0040",)),
    "T1485": ("Data Destruction", ("TA0040",)),
    "T1491": ("Defacement", ("TA0040",)),
    "T1531": ("Account Access Removal", ("TA0040",)),
}

TECHNIQUE_ID = re.compile(r"^T\d{4}$")


def normalize(values: list[str]) -> list[str]:
    """Upper-case, de-duplicate and validate technique IDs; raises ValueError naming the first unknown one."""
    result: list[str] = []
    for value in values:
        technique = value.strip().upper()
        if technique not in TECHNIQUES:
            raise ValueError(technique[:16])
        if technique not in result:
            result.append(technique)
    return result


def catalog() -> dict:
    return {
        "tactics": [{"id": tid, "name": name} for tid, name in TACTICS],
        "techniques": [
            {"id": tid, "name": name, "tactics": list(tactics)}
            for tid, (name, tactics) in TECHNIQUES.items()
        ],
    }
