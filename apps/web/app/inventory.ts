export const kinds = ["server", "router", "switch", "firewall", "vm", "other"] as const;
export type Kind = (typeof kinds)[number];
export type Asset = {
  id: string; name: string; address: string; kind: Kind; reachable: boolean | null; simulated: boolean;
};
export type Sample = { observed_at: string; reachable: boolean; latency_ms: number | null };
export type Network = { nodes: Asset[]; links: { source: string; target: string }[] };

export const inventoryCopy = {
  uz: {
    title: "Qurilmalar inventari", topology: "Tarmoq topologiyasi", back: "Umumiy ko‘rinish",
    demo: "Discovery, topologiya va monitoring natijalari simulyatsiya qilingan.",
    unavailable: "Inventar mavjud emas. Mahalliy hisobingizga tashkilot a’zoligi kerak yoki servis vaqtincha ishlamayapti.",
    empty: "Qurilma topilmadi.", name: "Nomi", address: "IP manzili", kind: "Turi", status: "Holati",
    kinds: { server: "Server", router: "Marshrutizator", switch: "Kommutator", firewall: "Tarmoq ekrani", vm: "Virtual mashina", other: "Boshqa" },
    all: "Barchasi", search: "Qidiruv", filter: "Filtrlash", add: "Qurilma qo‘shish",
    save: "Saqlash", delete: "O‘chirish", confirm: "O‘chirishni tasdiqlayman",
    up: "Ishlayapti", down: "Javob bermayapti", unknown: "Noma’lum", history: "Monitoring tarixi",
    noHistory: "Hali kuzatuvlar yo‘q.", alerts: "Ogohlantirishlar", noAlerts: "Bu sahifada faol ogohlantirish yo‘q.",
    cidr: "Ruxsat etilgan CIDR", discovery: "Simulyatsiya qilingan discovery",
    dry: "Oldindan ko‘rish", run: "Import va namuna olish", previous: "Oldingi", next: "Keyingi",
    select: "Tafsilot uchun qurilmani tanlang.", links: "Sintetik bog‘lanishlar", saved: "O‘zgarish saqlandi.",
    error: "Amal bajarilmadi. Qiymatlar, ruxsat yoki CIDR chegarasini tekshiring.",
    limited: "Urinishlar chegarasi. Birozdan keyin qayta urinib ko‘ring.",
    result: "Topilgan sintetik qurilmalar", audit: "Discovery tarixi", actor: "Akkaunt",
    changes: "Inventar o‘zgarishlari tarixi", changeActions: { created: "Qo‘shildi", updated: "O‘zgartirildi", deleted: "O‘chirildi" },
    outcomes: { preview: "Oldindan ko‘rildi", imported: "Import bajarildi", denied: "Rad etildi", limited: "Limitga yetdi", unavailable: "Servis mavjud emas" },
  },
  en: {
    title: "Asset inventory", topology: "Network topology", back: "Overview",
    demo: "Discovery, topology and monitoring results are simulated.",
    unavailable: "Inventory is unavailable. Your local account needs organization membership or the service is temporarily unavailable.",
    empty: "No assets found.", name: "Name", address: "IP address", kind: "Type", status: "Status",
    kinds: { server: "Server", router: "Router", switch: "Switch", firewall: "Firewall", vm: "Virtual machine", other: "Other" },
    all: "All", search: "Search", filter: "Apply filters", add: "Add asset",
    save: "Save", delete: "Delete", confirm: "Confirm deletion",
    up: "Reachable", down: "Unreachable", unknown: "Unknown", history: "Monitoring history",
    noHistory: "No observations yet.", alerts: "Alerts", noAlerts: "No active alerts on this page.",
    cidr: "Allowed CIDR", discovery: "Simulated discovery",
    dry: "Preview", run: "Import and sample", previous: "Previous", next: "Next",
    select: "Select a device to see details.", links: "Synthetic links", saved: "Changes saved.",
    error: "The action failed. Check your values, permissions or allowed CIDR.",
    limited: "Rate limit reached. Try again shortly.",
    result: "Matching synthetic devices", audit: "Discovery history", actor: "Account",
    changes: "Inventory change history", changeActions: { created: "Added", updated: "Edited", deleted: "Deleted" },
    outcomes: { preview: "Previewed", imported: "Imported", denied: "Denied", limited: "Rate limited", unavailable: "Unavailable" },
  },
};

export function status(reachable: boolean | null) {
  return reachable === null ? "unknown" : reachable ? "up" : "down";
}
