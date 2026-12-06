import type { Locale } from "./messages";
import type { NavId } from "./shell/nav";

/** Modules that have a page but no implementation yet. Each is shown as an honest roadmap card, never as working software. */
export const roadmapModules = ["dashboards", "syslog", "configs", "siem", "hunting", "pentest", "aiShield", "learning", "lab", "agents"] as const;
export type RoadmapModule = (typeof roadmapModules)[number];

/** URL segment of every module page; also used by navigation. */
export const modulePaths: Record<RoadmapModule | "incidents" | "vulns" | "playbooks" | "mitre", string> = {
  dashboards: "dashboards", syslog: "syslog", configs: "configs", siem: "siem", hunting: "hunting", pentest: "pentest",
  aiShield: "ai-shield", learning: "learning", lab: "lab", agents: "agents",
  incidents: "incidents", vulns: "vulnerabilities", playbooks: "playbooks", mitre: "mitre",
};

export const moduleBySegment = (segment: string): RoadmapModule | null =>
  roadmapModules.find((id) => modulePaths[id] === segment) ?? null;

/** Live modules a roadmap page links to, so the user can see what already exists. */
export const related: Record<RoadmapModule, NavId[]> = {
  dashboards: ["overview", "monitoring", "logs"],
  syslog: ["logs", "monitoring", "assets"],
  configs: ["assets", "logs"],
  siem: ["logs", "incidents", "mitre"],
  hunting: ["logs", "assets", "incidents"],
  pentest: ["scope", "vulns", "assets"],
  aiShield: ["knowledge", "aiModels", "logs"],
  learning: ["knowledge", "aiModels"],
  lab: ["scope"],
  agents: ["aiModels", "knowledge", "scope"],
};

type Entry = { summary: string; will: string[]; needs: string[]; guard: string[] };

const en: Record<RoadmapModule, Entry> = {
  dashboards: {
    summary: "Build your own dashboards from the widgets that already exist on the overview pages.",
    will: ["Pick, order and resize widgets per user", "Share a layout with the organization", "Every widget keeps its Live / Synthetic / Not collected label"],
    needs: ["A saved-layout table per user and organization"],
    guard: ["Widgets read only data the signed-in role may see", "No widget may show invented numbers"],
  },
  syslog: {
    summary: "Receive syslog messages from routers, firewalls and servers and keep them searchable.",
    will: ["UDP and TCP receiver on an unprivileged port, RFC 3164 and RFC 5424 parsing", "Map the sending IP to a known asset", "Retention limit and per-source rate limit"],
    needs: ["A separate receiver service, so a message flood cannot slow the API", "A device configured to send syslog to Sentinel"],
    guard: ["Only allowlisted source networks are accepted", "Messages are stored as data, never executed or rendered as HTML"],
  },
  configs: {
    summary: "Keep a history of device configurations and see exactly what changed between two versions.",
    will: ["Upload or paste a configuration per asset", "Side-by-side difference between versions", "Passwords, keys and SNMP communities are masked before storage"],
    needs: ["Configuration snapshots table", "Later: read-only backup over SSH with a stored credential and an approved scope"],
    guard: ["Sentinel never pushes a configuration to a device", "Secrets are masked before they are saved, not only when shown"],
  },
  siem: {
    summary: "Correlate events from syslog, the activity log and monitoring into alerts and incidents.",
    will: ["Deterministic correlation rules (count, sequence, threshold)", "Each rule mapped to MITRE ATT&CK techniques", "A matching rule opens an incident with the evidence attached"],
    needs: ["The Syslog receiver", "A normalized event store with retention"],
    guard: ["Rules only raise alerts; they never block traffic or change devices", "AI summaries are labelled as drafts"],
  },
  hunting: {
    summary: "Search across logs, assets, incidents and vulnerabilities with saved, reviewable queries.",
    will: ["Structured query builder (field, operator, value)", "Saved hunts with owner and last result count", "Turn a hunt result into an incident"],
    needs: ["The SIEM event store for log-wide searches"],
    guard: ["Read-only: a hunt can never modify data", "Results are limited to the user's own organization"],
  },
  pentest: {
    summary: "Run authorized, non-destructive security assessments and track their findings.",
    will: ["Assessments bound to an approved Scope Manager authorization", "Low-risk adapters first: testssl.sh, Trivy, Semgrep, Gitleaks", "Findings flow into the Vulnerabilities register"],
    needs: ["The isolated Security Lab, to verify each adapter before use", "An assessment worker with per-run network isolation"],
    guard: ["Every target passes the scope check before any tool starts", "No exploitation, credential attacks, persistence or lateral movement", "Intrusive checks need a separate approval for each run"],
  },
  aiShield: {
    summary: "Inventory the AI applications you use and check prompts for sensitive data before they leave.",
    will: ["Register AI apps, providers and the data classes they may receive", "DLP detectors: card numbers, IBAN, keys, personal IDs, with block / redact / alert per policy", "Prompt-injection screening based on the Knowledge Center rules"],
    needs: ["A policy table per organization", "Later: an inline proxy in front of external AI providers"],
    guard: ["Detection is deterministic and explains which rule fired", "The Shield never claims complete prevention"],
  },
  learning: {
    summary: "Keep the knowledge base current from approved sources, with evaluation before anything goes live.",
    will: ["Register approved sources with a schedule and integrity check", "Candidate knowledge versions evaluated against your question sets", "Promotion by an administrator, with one-click rollback"],
    needs: ["Evaluation sets", "A worker that fetches only approved sources"],
    guard: ["Nothing is promoted automatically", "No changes to code, policies, permissions or model weights"],
  },
  lab: {
    summary: "An isolated laboratory with intentionally vulnerable applications for safe practice and tool verification.",
    will: ["Separate Compose project and network with no route to production", "Pinned images such as OWASP Juice Shop and DVWA", "Lab verification records for every assessment adapter"],
    needs: ["Disk space and an explicit decision to start the lab"],
    guard: ["The lab network cannot reach the data network or the internet", "Lab targets never count as authorization for real systems"],
  },
  agents: {
    summary: "Specialised AI assistants (SOC analyst, network analyst, report writer) that use typed, read-only tools.",
    will: ["Agent profiles with an allowed tool list and output schema", "Tools call Sentinel's own API with the user's permissions", "Change requests become proposals that a person approves"],
    needs: ["A configured AI model (Model Manager)", "The policy engine for proposals"],
    guard: ["No shell, raw network or credential access", "An agent cannot change its own permissions or policies"],
  },
};

const uz: Record<RoadmapModule, Entry> = {
  dashboards: {
    summary: "Bosh sahifadagi mavjud vidjetlardan o‘zingizga mos panel yig‘ing.",
    will: ["Har bir foydalanuvchi vidjetlarni tanlaydi, tartiblaydi va o‘lchamini o‘zgartiradi", "Panelni tashkilot bilan ulashish", "Har bir vidjet Jonli / Sintetik / Yig‘ilmagan belgisini saqlaydi"],
    needs: ["Foydalanuvchi va tashkilot uchun saqlangan panel jadvali"],
    guard: ["Vidjetlar faqat joriy rol ko‘rishi mumkin bo‘lgan ma’lumotni o‘qiydi", "Hech bir vidjet o‘ylab topilgan raqam ko‘rsatmaydi"],
  },
  syslog: {
    summary: "Router, firewall va serverlardan syslog xabarlarini qabul qilib, qidiriladigan holda saqlash.",
    will: ["Imtiyozsiz portda UDP va TCP qabul qiluvchi, RFC 3164 va RFC 5424 tahlili", "Yuboruvchi IP manzilni ma’lum aktivga bog‘lash", "Saqlash muddati va har bir manba uchun tezlik chegarasi"],
    needs: ["Alohida qabul qiluvchi xizmat — xabarlar oqimi API’ni sekinlashtirmasligi uchun", "Syslog’ni Sentinel’ga yuborishga sozlangan qurilma"],
    guard: ["Faqat ruxsat etilgan manba tarmoqlari qabul qilinadi", "Xabarlar faqat ma’lumot sifatida saqlanadi, hech qachon bajarilmaydi yoki HTML sifatida chiqarilmaydi"],
  },
  configs: {
    summary: "Qurilma konfiguratsiyalari tarixini saqlash va ikki versiya orasida nima o‘zgarganini aniq ko‘rish.",
    will: ["Har bir aktiv uchun konfiguratsiyani yuklash yoki joylash", "Versiyalar orasidagi farqni yonma-yon ko‘rish", "Parollar, kalitlar va SNMP community saqlashdan oldin yashiriladi"],
    needs: ["Konfiguratsiya nusxalari jadvali", "Keyinroq: saqlangan kirish ma’lumoti va tasdiqlangan doira bilan SSH orqali faqat o‘qish"],
    guard: ["Sentinel hech qachon qurilmaga konfiguratsiya yubormaydi", "Maxfiy qiymatlar ko‘rsatishda emas, saqlashdan oldin yashiriladi"],
  },
  siem: {
    summary: "Syslog, faoliyat logi va monitoring hodisalarini bog‘lab, alert va incidentlarga aylantirish.",
    will: ["Aniq korrelyatsiya qoidalari (soni, ketma-ketlik, chegara)", "Har bir qoida MITRE ATT&CK texnikalariga bog‘langan", "Mos kelgan qoida dalillari bilan incident ochadi"],
    needs: ["Syslog qabul qiluvchi", "Saqlash muddati belgilangan, normallashtirilgan hodisalar ombori"],
    guard: ["Qoidalar faqat alert chiqaradi; trafikni bloklamaydi va qurilmani o‘zgartirmaydi", "AI xulosalari qoralama deb belgilanadi"],
  },
  hunting: {
    summary: "Loglar, aktivlar, incidentlar va zaifliklar bo‘ylab saqlanadigan, tekshiriladigan so‘rovlar bilan qidirish.",
    will: ["Tuzilgan so‘rov yaratuvchi (maydon, operator, qiymat)", "Egasi va oxirgi natija soni bilan saqlangan qidiruvlar", "Qidiruv natijasidan incident yaratish"],
    needs: ["Butun loglar bo‘ylab qidirish uchun SIEM hodisalar ombori"],
    guard: ["Faqat o‘qish: qidiruv hech qachon ma’lumotni o‘zgartirmaydi", "Natijalar faqat foydalanuvchining o‘z tashkiloti bilan cheklanadi"],
  },
  pentest: {
    summary: "Ruxsat berilgan, buzmaydigan xavfsizlik tekshiruvlarini o‘tkazish va topilmalarni kuzatish.",
    will: ["Tekshiruvlar Ruxsat doirasidagi tasdiqlangan ruxsatga bog‘lanadi", "Avval kam xavfli vositalar: testssl.sh, Trivy, Semgrep, Gitleaks", "Topilmalar Zaifliklar reyestriga tushadi"],
    needs: ["Har bir vositani ishlatishdan oldin tekshirish uchun alohida Security Lab", "Har bir ishga tushirish uchun tarmog‘i ajratilgan tekshiruv ishchisi"],
    guard: ["Har bir maqsad vosita ishga tushishidan oldin doira tekshiruvidan o‘tadi", "Ekspluatatsiya, parol hujumlari, tizimda qolib ketish va yon tomonga harakat yo‘q", "Tizimga ta’sir qiluvchi tekshiruvlar har safar alohida tasdiqlanadi"],
  },
  aiShield: {
    summary: "Ishlatilayotgan AI ilovalarini ro‘yxatga olish va so‘rovlar tashqariga chiqishidan oldin maxfiy ma’lumotni tekshirish.",
    will: ["AI ilovalari, provayderlar va ularga beriladigan ma’lumot turlarini ro‘yxatga olish", "DLP detektorlari: karta raqami, IBAN, kalitlar, shaxsiy ID; siyosat bo‘yicha bloklash, yashirish yoki ogohlantirish", "Knowledge Center qoidalari asosida prompt-injection tekshiruvi"],
    needs: ["Tashkilot uchun siyosat jadvali", "Keyinroq: tashqi AI provayderlari oldidagi proksi"],
    guard: ["Aniqlash deterministik va qaysi qoida ishlaganini tushuntiradi", "Shield hech qachon to‘liq himoya va’da qilmaydi"],
  },
  learning: {
    summary: "Bilim bazasini tasdiqlangan manbalardan yangilab borish; hamma narsa ishga tushishdan oldin baholanadi.",
    will: ["Jadval va yaxlitlik tekshiruvi bilan tasdiqlangan manbalarni ro‘yxatga olish", "Yangi bilim versiyalari sizning savollar to‘plamingizda baholanadi", "Administrator tasdiqlaydi, bir bosishda orqaga qaytarish mumkin"],
    needs: ["Baholash to‘plamlari", "Faqat tasdiqlangan manbalarni yuklaydigan ishchi"],
    guard: ["Hech narsa avtomatik ishga tushmaydi", "Kod, siyosat, ruxsatlar yoki model og‘irliklari o‘zgartirilmaydi"],
  },
  lab: {
    summary: "Xavfsiz mashq qilish va vositalarni tekshirish uchun ataylab zaif ilovalari bor alohida laboratoriya.",
    will: ["Ishlab chiqarish tarmog‘iga yo‘li yo‘q alohida Compose loyiha va tarmoq", "OWASP Juice Shop va DVWA kabi qat’iy versiyali obrazlar", "Har bir tekshiruv vositasi uchun laboratoriya tekshiruvi yozuvi"],
    needs: ["Disk joyi va laboratoriyani ishga tushirish bo‘yicha aniq qaror"],
    guard: ["Laboratoriya tarmog‘i ma’lumotlar tarmog‘iga ham, internetga ham chiqa olmaydi", "Laboratoriya maqsadlari haqiqiy tizimlar uchun ruxsat hisoblanmaydi"],
  },
  agents: {
    summary: "Turli vazifali AI yordamchilar (SOC tahlilchi, tarmoq tahlilchi, hisobot yozuvchi) faqat o‘qiydigan, aniq turdagi vositalar bilan.",
    will: ["Ruxsat etilgan vositalar ro‘yxati va javob sxemasiga ega agent profillari", "Vositalar Sentinel API’ni foydalanuvchining o‘z huquqlari bilan chaqiradi", "O‘zgartirish so‘rovlari inson tasdiqlaydigan taklifga aylanadi"],
    needs: ["Sozlangan AI model (Model Manager)", "Takliflar uchun siyosat mexanizmi"],
    guard: ["Shell, to‘g‘ridan-to‘g‘ri tarmoq yoki kirish ma’lumotlariga ruxsat yo‘q", "Agent o‘z ruxsatlari va siyosatlarini o‘zgartira olmaydi"],
  },
};

export const modulesCopy = {
  en: {
    stage: "In development", status: "Not working yet",
    honest: "This module is not implemented yet. The page shows what it will do and what it needs; it does not collect, scan or analyse anything.",
    will: "What it will do", needs: "What it needs first", guard: "Safety rules", related: "Already working", modules: en,
  },
  uz: {
    stage: "Ishlab chiqilmoqda", status: "Hali ishlamaydi",
    honest: "Bu modul hali amalga oshirilmagan. Sahifa u nima qilishini va unga nima kerakligini ko‘rsatadi; hech narsa yig‘ilmaydi, skanerlanmaydi va tahlil qilinmaydi.",
    will: "Nima qiladi", needs: "Avval nima kerak", guard: "Xavfsizlik qoidalari", related: "Hozir ishlaydiganlar", modules: uz,
  },
} satisfies Record<Locale, unknown>;
