import type { Locale } from "./messages";

export const severities = ["critical", "high", "medium", "low"] as const;
export type Severity = (typeof severities)[number];
export const incidentStatuses = ["open", "investigating", "contained", "resolved", "closed"] as const;
export type IncidentStatus = (typeof incidentStatuses)[number];
export const vulnStatuses = ["open", "in_progress", "accepted", "fixed", "false_positive"] as const;
export type VulnStatus = (typeof vulnStatuses)[number];
export const phases = ["detect", "contain", "eradicate", "recover", "lessons"] as const;

const codes = ["saved", "error", "unknown_technique", "alert_not_found", "alert_has_incident", "asset_not_found", "invalid_transition",
  "note_required", "unknown_assignee", "unknown_playbook", "playbook_already_started", "playbook_not_started", "unknown_step",
  "invalid_cve", "invalid_cwe", "invalid_cvss_vector", "severity_required", "acceptance_period_required", "invalid_acceptance_period",
  "duplicate"] as const;
export type SecopsCode = (typeof codes)[number];
export const isSecopsCode = (value: unknown): value is SecopsCode => typeof value === "string" && (codes as readonly string[]).includes(value);

export type Incident = {
  id: string; ref: string; title: string; description: string; severity: Severity; status: IncidentStatus;
  asset_id: string | null; alert_id: string | null; asset_name: string | null; asset_address: string | null; techniques: string[];
  assignee: string | null; created_by: string | null; created_at: string; updated_at: string; resolved_at: string | null; closed_at: string | null;
};
export type IncidentStats = { active: number; critical: number; high: number; open: number; resolved_30d: number; mttr_seconds: number | null };
export type Vulnerability = {
  id: string; ref: string; title: string; description: string; remediation: string; severity: Severity; cvss: number | null;
  cvss_vector: string | null; cve: string[]; cwe: string | null; asset_id: string | null; asset_name: string | null; asset_address: string | null;
  status: VulnStatus; accepted_until: string | null; due_at: string; occurrences: number; first_seen: string; last_seen: string;
  resolved_at: string | null; overdue: boolean; acceptance_expired: boolean; created_by: string | null;
};
export type VulnStats = { active: number; critical: number; high: number; medium: number; low: number; overdue: number; accepted: number; fixed_30d: number };
export type Playbook = {
  key: string; title: { en: string; uz: string }; techniques: string[];
  steps: { phase: (typeof phases)[number]; en: string; uz: string }[]; runs?: number; finished?: number;
};
export type Technique = { id: string; name: string; tactics: string[]; incidents?: number; active?: number; playbooks?: string[] };

const en = {
  severity: { critical: "Critical", high: "High", medium: "Medium", low: "Low" },
  results: {
    saved: "Saved.", error: "The request failed. Nothing was changed.", unknown_technique: "Unknown MITRE ATT&CK technique ID.",
    alert_not_found: "That alert does not exist in your organization.", alert_has_incident: "An incident already exists for this alert.",
    asset_not_found: "That asset does not exist in your organization.", invalid_transition: "This status change is not allowed from the current status.",
    note_required: "Write a short note explaining this change.", unknown_assignee: "That user is not a member of your organization.",
    unknown_playbook: "Unknown playbook.", playbook_already_started: "This playbook is already attached to the incident.",
    playbook_not_started: "Attach the playbook first.", unknown_step: "Unknown playbook step.",
    invalid_cve: "CVE IDs look like CVE-2024-3094.", invalid_cwe: "CWE IDs look like CWE-79.",
    invalid_cvss_vector: "The CVSS vector is not valid (expected e.g. CVSS:3.1/AV:N/AC:L/…).", severity_required: "Choose a severity or enter a CVSS score.",
    acceptance_period_required: "Risk acceptance needs an end date.", invalid_acceptance_period: "Risk acceptance must end within the next 365 days.",
    duplicate: "This finding was already recorded; its occurrence count was increased instead of creating a duplicate.",
  },
  common: { none: "—", asset: "Asset", created: "Created", updated: "Updated", by: "By", note: "Note", save: "Save", saving: "Saving…",
    filter: "Filter", all: "All", status: "Status", severity: "Severity", title: "Title", description: "Description", techniques: "MITRE ATT&CK techniques",
    techniquesHint: "Comma-separated IDs, e.g. T1566, T1078", viewer: "Only administrators can change records. You can read everything.", back: "Back to list",
    timeline: "Timeline", noAsset: "No asset", activeOnly: "Active only" },
  incidents: {
    title: "Incidents", intro: "Record and work security incidents from first report to closure. Every change is written to the timeline and the activity log.",
    kpi: { active: "Active", critical: "Critical", high: "High", open: "Not yet triaged", resolved: "Resolved (30 days)", mttr: "Mean time to resolve" },
    status: { open: "Open", investigating: "Investigating", contained: "Contained", resolved: "Resolved", closed: "Closed" },
    empty: "No incidents. Create one when something needs investigation, or open one from a monitoring alert.",
    create: "New incident", createFromAlert: "Open an incident for this alert", alertLinked: "Linked monitoring alert",
    assignee: "Assignee", unassigned: "Unassigned", change: "Change status", to: "New status",
    noteHint: "Required when resolving or reopening", addNote: "Add note", notePlaceholder: "What was found or done",
    details: "Details", update: "Update", playbooks: "Response playbooks", attach: "Attach playbook", progress: "{done} of {total} steps",
    events: { created: "Created", status: "Status changed", note: "Note", updated: "Updated", playbook: "Playbook attached", step: "Playbook step" },
  },
  vulns: {
    title: "Vulnerabilities", intro: "One register for every known weakness: CVSS decides the severity, the SLA sets a due date, and repeated reports of the same issue are merged.",
    kpi: { active: "Open", critical: "Critical", high: "High", overdue: "Past due date", accepted: "Risk accepted", fixed: "Fixed (30 days)" },
    status: { open: "Open", in_progress: "In progress", accepted: "Risk accepted", fixed: "Fixed", false_positive: "False positive" },
    empty: "No vulnerabilities recorded. Findings are entered by hand for now; assessment tools will add them later.",
    create: "Record a vulnerability", cvss: "CVSS score (0.1–10)", vector: "CVSS vector (optional)", cve: "CVE IDs (comma-separated)", cwe: "CWE (optional)",
    remediation: "Remediation", due: "Due", overdue: "Overdue", expired: "Acceptance expired", occurrences: "Reported", times: "×",
    sla: "SLA: critical {critical} days, high {high}, medium {medium}, low {low}. A CVSS score overrides the chosen severity.",
    acceptedUntil: "Accepted until", firstSeen: "First seen", lastSeen: "Last seen", change: "Change status",
    acceptHint: "Risk acceptance: end date (at most 365 days)",
    events: { created: "Recorded", seen_again: "Reported again", status: "Status changed" },
  },
  playbooks: {
    title: "Response playbooks", intro: "Step-by-step checklists for common incidents, organised by the NIST SP 800-61 phases. A person performs each step and ticks it off on the incident; Sentinel never executes anything.",
    steps: "steps", used: "Used in {runs} incidents, {finished} completed", phase: { detect: "Detect and analyse", contain: "Contain", eradicate: "Eradicate", recover: "Recover", lessons: "Lessons learned" },
    techniques: "Covers techniques", howTo: "To use a playbook, open an incident and attach it there.",
  },
  mitre: {
    title: "MITRE ATT&CK", intro: "Enterprise tactics and a curated set of common techniques. Cells light up when incidents are tagged with a technique; a mark shows that a response playbook covers it.",
    legendIncident: "Tagged on incidents", legendActive: "On an active incident", legendPlaybook: "Covered by a playbook",
    tagged: "Techniques seen", coverage: "Playbook coverage", attribution: "MITRE ATT&CK® is a registered trademark of The MITRE Corporation. IDs and names are used under its terms of use.",
    incidents: "incidents", search: "Find a technique",
    tactics: { TA0043: "Reconnaissance", TA0042: "Resource Development", TA0001: "Initial Access", TA0002: "Execution", TA0003: "Persistence",
      TA0004: "Privilege Escalation", TA0005: "Defense Evasion", TA0006: "Credential Access", TA0007: "Discovery", TA0008: "Lateral Movement",
      TA0009: "Collection", TA0011: "Command and Control", TA0010: "Exfiltration", TA0040: "Impact" },
  },
};

const uz: typeof en = {
  severity: { critical: "Kritik", high: "Yuqori", medium: "O‘rta", low: "Past" },
  results: {
    saved: "Saqlandi.", error: "So‘rov bajarilmadi. Hech narsa o‘zgarmadi.", unknown_technique: "Noma’lum MITRE ATT&CK texnika ID’si.",
    alert_not_found: "Bunday alert tashkilotingizda yo‘q.", alert_has_incident: "Bu alert uchun incident allaqachon ochilgan.",
    asset_not_found: "Bunday aktiv tashkilotingizda yo‘q.", invalid_transition: "Joriy holatdan bunday o‘tish mumkin emas.",
    note_required: "Bu o‘zgarishni tushuntiruvchi qisqa izoh yozing.", unknown_assignee: "Bu foydalanuvchi tashkilotingiz a’zosi emas.",
    unknown_playbook: "Noma’lum ssenariy.", playbook_already_started: "Bu ssenariy incidentga allaqachon biriktirilgan.",
    playbook_not_started: "Avval ssenariyni biriktiring.", unknown_step: "Noma’lum ssenariy qadami.",
    invalid_cve: "CVE ID ko‘rinishi: CVE-2024-3094.", invalid_cwe: "CWE ID ko‘rinishi: CWE-79.",
    invalid_cvss_vector: "CVSS vektori noto‘g‘ri (masalan, CVSS:3.1/AV:N/AC:L/…).", severity_required: "Darajani tanlang yoki CVSS bahosini kiriting.",
    acceptance_period_required: "Xavfni qabul qilish uchun tugash sanasi kerak.", invalid_acceptance_period: "Xavfni qabul qilish keyingi 365 kun ichida tugashi kerak.",
    duplicate: "Bu topilma avval qayd etilgan; yangi yozuv o‘rniga takrorlanishlar soni oshirildi.",
  },
  common: { none: "—", asset: "Aktiv", created: "Yaratildi", updated: "Yangilandi", by: "Kim", note: "Izoh", save: "Saqlash", saving: "Saqlanmoqda…",
    filter: "Saralash", all: "Hammasi", status: "Holat", severity: "Daraja", title: "Nomi", description: "Tavsif", techniques: "MITRE ATT&CK texnikalari",
    techniquesHint: "Vergul bilan ajratilgan ID’lar, masalan T1566, T1078", viewer: "Yozuvlarni faqat administratorlar o‘zgartiradi. Siz hammasini o‘qiy olasiz.", back: "Ro‘yxatga qaytish",
    timeline: "Xronologiya", noAsset: "Aktivsiz", activeOnly: "Faqat faollar" },
  incidents: {
    title: "Incidentlar", intro: "Xavfsizlik incidentlarini birinchi xabardan yopilguncha qayd eting va boshqaring. Har bir o‘zgarish xronologiyaga va faoliyat logiga yoziladi.",
    kpi: { active: "Faol", critical: "Kritik", high: "Yuqori", open: "Hali ko‘rilmagan", resolved: "Hal qilingan (30 kun)", mttr: "O‘rtacha hal qilish vaqti" },
    status: { open: "Ochiq", investigating: "Tekshirilmoqda", contained: "Cheklangan", resolved: "Hal qilingan", closed: "Yopilgan" },
    empty: "Incidentlar yo‘q. Tekshirish kerak bo‘lgan holat bo‘lsa, yangisini yarating yoki monitoring alertidan oching.",
    create: "Yangi incident", createFromAlert: "Bu alert uchun incident ochish", alertLinked: "Bog‘langan monitoring alerti",
    assignee: "Mas’ul", unassigned: "Biriktirilmagan", change: "Holatni o‘zgartirish", to: "Yangi holat",
    noteHint: "Hal qilish yoki qayta ochishda majburiy", addNote: "Izoh qo‘shish", notePlaceholder: "Nima topildi yoki nima qilindi",
    details: "Tafsilotlar", update: "Yangilash", playbooks: "Javob ssenariylari", attach: "Ssenariy biriktirish", progress: "{total} qadamdan {done} tasi",
    events: { created: "Yaratildi", status: "Holat o‘zgardi", note: "Izoh", updated: "Yangilandi", playbook: "Ssenariy biriktirildi", step: "Ssenariy qadami" },
  },
  vulns: {
    title: "Zaifliklar", intro: "Barcha ma’lum zaifliklar uchun yagona reyestr: darajani CVSS belgilaydi, SLA muddat qo‘yadi, bir xil muammo haqidagi takroriy xabarlar birlashtiriladi.",
    kpi: { active: "Ochiq", critical: "Kritik", high: "Yuqori", overdue: "Muddati o‘tgan", accepted: "Xavf qabul qilingan", fixed: "Tuzatilgan (30 kun)" },
    status: { open: "Ochiq", in_progress: "Ishlanmoqda", accepted: "Xavf qabul qilingan", fixed: "Tuzatilgan", false_positive: "Noto‘g‘ri topilma" },
    empty: "Zaifliklar qayd etilmagan. Hozircha topilmalar qo‘lda kiritiladi; keyinroq tekshiruv vositalari ularni qo‘shadi.",
    create: "Zaiflikni qayd etish", cvss: "CVSS bahosi (0.1–10)", vector: "CVSS vektori (ixtiyoriy)", cve: "CVE ID’lar (vergul bilan)", cwe: "CWE (ixtiyoriy)",
    remediation: "Tuzatish yo‘li", due: "Muddat", overdue: "Muddati o‘tgan", expired: "Qabul muddati tugagan", occurrences: "Xabar qilingan", times: "marta",
    sla: "SLA: kritik {critical} kun, yuqori {high}, o‘rta {medium}, past {low}. CVSS bahosi kiritilsa, tanlangan daraja o‘rniga u ishlatiladi.",
    acceptedUntil: "Qabul qilingan muddat", firstSeen: "Birinchi aniqlangan", lastSeen: "Oxirgi aniqlangan", change: "Holatni o‘zgartirish",
    acceptHint: "Xavfni qabul qilish: tugash sanasi (ko‘pi bilan 365 kun)",
    events: { created: "Qayd etildi", seen_again: "Yana xabar qilindi", status: "Holat o‘zgardi" },
  },
  playbooks: {
    title: "Javob ssenariylari", intro: "Ko‘p uchraydigan incidentlar uchun NIST SP 800-61 bosqichlari bo‘yicha qadamma-qadam ro‘yxatlar. Har bir qadamni inson bajaradi va incidentda belgilaydi; Sentinel hech narsani o‘zi bajarmaydi.",
    steps: "qadam", used: "{runs} ta incidentda ishlatilgan, {finished} tasi tugallangan", phase: { detect: "Aniqlash va tahlil", contain: "Cheklash", eradicate: "Bartaraf etish", recover: "Tiklash", lessons: "Xulosalar" },
    techniques: "Qamrab olgan texnikalar", howTo: "Ssenariyni ishlatish uchun incidentni oching va uni o‘sha yerda biriktiring.",
  },
  mitre: {
    title: "MITRE ATT&CK", intro: "Enterprise taktikalari va ko‘p uchraydigan texnikalarning tanlangan to‘plami. Incidentlar texnika bilan belgilansa, katak yonadi; belgi esa texnikani javob ssenariysi qamrab olganini bildiradi.",
    legendIncident: "Incidentlarda belgilangan", legendActive: "Faol incidentda", legendPlaybook: "Ssenariy bilan qamralgan",
    tagged: "Uchragan texnikalar", coverage: "Ssenariy qamrovi", attribution: "MITRE ATT&CK® — The MITRE Corporation’ning ro‘yxatdan o‘tgan savdo belgisi. ID va nomlar uning foydalanish shartlari asosida ishlatiladi.",
    incidents: "incident", search: "Texnikani qidirish",
    tactics: { TA0043: "Razvedka", TA0042: "Resurs tayyorlash", TA0001: "Dastlabki kirish", TA0002: "Bajarish", TA0003: "Tizimda qolish",
      TA0004: "Huquqlarni oshirish", TA0005: "Himoyani chetlab o‘tish", TA0006: "Kirish ma’lumotlarini olish", TA0007: "Tizimni o‘rganish", TA0008: "Yon tomonga harakat",
      TA0009: "Ma’lumot yig‘ish", TA0011: "Boshqaruv kanali (C2)", TA0010: "Ma’lumotni olib chiqish", TA0040: "Zarar yetkazish" },
  },
};

export const secopsCopy: Record<Locale, typeof en> = { en, uz };

/** Parse a `result` search parameter into a known code. */
export const resultOf = (value: unknown): SecopsCode | null => (isSecopsCode(value) ? value : null);
