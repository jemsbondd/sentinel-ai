import type { Locale } from "./messages";

export const logLevels = ["debug", "info", "warning", "error", "security"] as const;
export const logCategories = ["auth", "inventory", "discovery", "monitoring", "collector", "ai", "knowledge", "scope", "incidents", "vulns", "syslog", "lab", "system"] as const;
export type LogLevel = (typeof logLevels)[number];

export const logsCopy = {
  uz: {
    title: "Faoliyat logi",
    intro: "Tashkilotingizdagi har bir muhim hodisa shu yerda jonli ko‘rinadi: kirishlar, qurilmalar, monitoring, AI va bilimlar bazasi.",
    privacy: "Parollar, tokenlar, hujjat matni va AI savollari logga hech qachon yozilmaydi.",
    live: "Jonli", paused: "To‘xtatilgan", pause: "To‘xtatish", resume: "Davom ettirish",
    search: "Qidirish", searchPlaceholder: "Hodisa, qurilma yoki foydalanuvchi…",
    level: "Daraja", category: "Bo‘lim", all: "Hammasi", showDebug: "Debug yozuvlarini ko‘rsatish",
    time: "Vaqt", actor: "Kim", action: "Amal", message: "Xabar",
    empty: "Log bo‘sh. Yangi hodisalar paydo bo‘lishi bilan shu yerda ko‘rinadi.",
    missing: "Log fayli yo‘q: u o‘chirilgan yoki hali birorta hodisa yozilmagan. Keyingi hodisa yangi fayl yaratadi.",
    file: "Fayl", size: "Hajmi", rotated: "Eski nusxa bor", limit: "Chegara", count: "Ko‘rsatilmoqda",
    unavailable: "Logni yuklab bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.",
    clear: {
      title: "Logni o‘chirish",
      body: "Log fayli va uning eski nusxasi diskdan butunlay o‘chiriladi, barcha yozuvlar yo‘qoladi. O‘chirish fakti (kim, qachon, necha bayt) xavfsizlik uchun alohida saqlanadi.",
      confirm: "Tushundim, logni butunlay o‘chirish", submit: "Logni o‘chirish", pending: "O‘chirilmoqda…",
      viewer: "Logni faqat administrator o‘chira oladi.",
      history: "O‘chirishlar tarixi", none: "Log hali o‘chirilmagan.", bytes: "bayt",
    },
    results: { cleared: "Log o‘chirildi.", error: "Amal bajarilmadi." },
    levels: { debug: "Debug", info: "Ma’lumot", warning: "Ogohlantirish", error: "Xato", security: "Xavfsizlik" },
    categories: { auth: "Kirish", inventory: "Inventar", discovery: "Discovery", monitoring: "Monitoring", collector: "Collector",
      ai: "AI", knowledge: "Bilimlar", scope: "Ruxsat doirasi", incidents: "Incidentlar", vulns: "Zaifliklar", syslog: "Syslog", lab: "Laboratoriya", system: "Tizim" },
  },
  en: {
    title: "Activity log",
    intro: "Every important event in your organization appears here live: sign-ins, devices, monitoring, AI and the knowledge base.",
    privacy: "Passwords, tokens, document text and AI questions are never written to the log.",
    live: "Live", paused: "Paused", pause: "Pause", resume: "Resume",
    search: "Search", searchPlaceholder: "Event, device or user…",
    level: "Level", category: "Area", all: "All", showDebug: "Show debug entries",
    time: "Time", actor: "Who", action: "Action", message: "Message",
    empty: "The log is empty. New events will appear here as they happen.",
    missing: "There is no log file: it was deleted or nothing has been logged yet. The next event creates a new file.",
    file: "File", size: "Size", rotated: "Older copy kept", limit: "Limit", count: "Showing",
    unavailable: "The log could not be loaded. Try again shortly.",
    clear: {
      title: "Delete log",
      body: "The log file and its older copy are removed from disk and every entry is gone. The deletion itself (who, when, how many bytes) is kept separately for security.",
      confirm: "I understand, delete the log permanently", submit: "Delete log", pending: "Deleting…",
      viewer: "Only administrators can delete the log.",
      history: "Deletion history", none: "The log has not been deleted yet.", bytes: "bytes",
    },
    results: { cleared: "Log deleted.", error: "The action failed." },
    levels: { debug: "Debug", info: "Info", warning: "Warning", error: "Error", security: "Security" },
    categories: { auth: "Sign-in", inventory: "Inventory", discovery: "Discovery", monitoring: "Monitoring", collector: "Collector",
      ai: "AI", knowledge: "Knowledge", scope: "Scope", incidents: "Incidents", vulns: "Vulnerabilities", syslog: "Syslog", lab: "Lab", system: "System" },
  },
} satisfies Record<Locale, unknown>;

export type LogEvent = {
  id: string; ts: string; level: LogLevel; category: string; action: string; actor: string; message: string;
  details: Record<string, string | number | boolean | null>;
};
export type LogStats = { exists: boolean; file: string; bytes: number; rotated: boolean; max_bytes: number };
