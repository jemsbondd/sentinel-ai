import type { Locale } from "./messages";

export const legalBases = ["own_assets", "written_contract", "internal_policy"] as const;
export const scopeStatuses = ["draft", "scheduled", "active", "expired", "revoked"] as const;
const codes = ["invalid", "public_address", "public_hostname", "too_broad", "invalid_period", "period_too_long", "already_expired",
  "invalid_window", "exclusion_outside_scope", "four_eyes", "not_draft", "already_revoked", "error"] as const;
export type ScopeCode = (typeof codes)[number];
export const isScopeCode = (value: unknown): value is ScopeCode => typeof value === "string" && (codes as readonly string[]).includes(value);

export const scopeCopy = {
  uz: {
    title: "Ruxsat doirasi",
    intro: "Xavfsizlik tekshiruvi faqat yozma ruxsat bilan, aniq doira va muddat ichida o‘tkaziladi. Bu modul ruxsatlarni qayd etadi va tekshiradi; o‘zi hech narsani skanerlamaydi.",
    rules: "Faqat ichki (RFC 1918, CGNAT, hujjatlash) manzillar va .internal, .lan, .local, .home.arpa, .test, .example domenlari qabul qilinadi. Ommaviy manzillar uchun egalikni tasdiqlash hali qo‘shilmagan, shuning uchun ular rad etiladi.",
    fourEyes: "To‘rt ko‘z qoidasi: ruxsatni yaratgan administrator uni o‘zi tasdiqlay olmaydi. Boshqa administrator tasdiqlashi kerak.",
    list: "Ruxsatlar", empty: "Hali ruxsat yaratilmagan.",
    owner: "Obyekt egasi", basis: "Huquqiy asos", period: "Amal qilish muddati", window: "Vaqt oynasi (UTC)", rps: "So‘rov/soniya chegarasi",
    include: "Doiradagi maqsadlar", exclude: "Istisnolar", evidence: "Hujjat SHA-256", notes: "Izoh",
    createdBy: "Yaratdi", approvedBy: "Tasdiqladi", revokedBy: "Bekor qildi", reason: "Sabab", none: "—",
    create: {
      title: "Yangi ruxsat (qoralama)", name: "Nomi", owner: "Obyekt egasi (tashkilot yoki bo‘lim)", basis: "Huquqiy asos",
      from: "Boshlanishi (UTC)", to: "Tugashi (UTC)", windowStart: "Oyna boshi (ixtiyoriy)", windowEnd: "Oyna oxiri (ixtiyoriy)", rps: "Maksimal so‘rov/soniya",
      include: "Maqsadlar — har qatorda bittadan IP, CIDR yoki ichki domen", exclude: "Istisnolar (ixtiyoriy)",
      evidence: "Imzolangan hujjat SHA-256 xeshi (ixtiyoriy; fayl saqlanmaydi)", notes: "Izoh (ixtiyoriy)",
      attest: "Bu obyektlarni tekshirishga yozma ruxsat borligini tasdiqlayman", submit: "Qoralama yaratish", pending: "Saqlanmoqda…",
    },
    approve: "Tasdiqlash", approveAttest: "Ruxsat hujjatini ko‘rib chiqdim", revoke: "Bekor qilish", revokeReason: "Bekor qilish sababi", delete: "Qoralamani o‘chirish",
    viewer: "Ruxsatlarni faqat administratorlar yaratadi, tasdiqlaydi va bekor qiladi.",
    check: { title: "Maqsadni tekshirish", target: "IP, CIDR yoki domen", submit: "Tekshirish", allowed: "Ruxsat berilgan", denied: "Ruxsat yo‘q",
      note: "Kelajakdagi har bir tekshiruv vositasi ishga tushishidan oldin aynan shu tekshiruvdan o‘tadi." },
    events: "Audit tarixi",
    statuses: { draft: "Qoralama", scheduled: "Rejalashtirilgan", active: "Faol", expired: "Muddati tugagan", revoked: "Bekor qilingan" },
    bases: { own_assets: "O‘z aktivlarimiz", written_contract: "Yozma shartnoma", internal_policy: "Ichki siyosat" },
    actions: { created: "Yaratildi", approved: "Tasdiqlandi", revoked: "Bekor qilindi", deleted: "O‘chirildi", checked: "Tekshirildi" },
    reasons: { authorized: "Faol, tasdiqlangan ruxsat doirasida", not_in_scope: "Hech bir ruxsat doirasida emas", excluded: "Istisnolar ro‘yxatida",
      outside_window: "Ruxsat etilgan vaqt oynasidan tashqarida", expired: "Ruxsat muddati tugagan", not_yet_valid: "Ruxsat hali boshlanmagan",
      revoked: "Ruxsat bekor qilingan", not_approved: "Ruxsat hali tasdiqlanmagan", invalid: "Noto‘g‘ri manzil yoki domen",
      public_address: "Ommaviy manzil: egalik tasdiqlanmagan", public_hostname: "Ommaviy domen: egalik tasdiqlanmagan", too_broad: "Diapazon juda keng (IPv4 uchun /16, IPv6 uchun /64 dan katta)" },
    errors: { invalid: "Maqsadlardan biri noto‘g‘ri yozilgan.", public_address: "Ommaviy IP manzil qabul qilinmaydi.", public_hostname: "Faqat ichki domenlar qabul qilinadi.",
      too_broad: "Diapazon juda keng.", invalid_period: "Tugash vaqti boshlanishdan keyin bo‘lishi kerak.", period_too_long: "Muddat 366 kundan oshmasligi kerak.",
      already_expired: "Tugash vaqti o‘tib ketgan.", invalid_window: "Vaqt oynasining ikkala chegarasini kiriting yoki ikkalasini bo‘sh qoldiring.",
      exclusion_outside_scope: "Istisno doiradagi maqsadlarga tegishli bo‘lishi kerak.", four_eyes: "Ruxsatni yaratgan administrator uni o‘zi tasdiqlay olmaydi.",
      not_draft: "Faqat qoralama holatidagi ruxsatni tasdiqlash yoki o‘chirish mumkin.", already_revoked: "Ruxsat allaqachon bekor qilingan.", error: "Amal bajarilmadi." },
    saved: "Saqlandi.",
  },
  en: {
    title: "Scope Manager",
    intro: "Security testing happens only with written authorization, within an exact scope and time period. This module records and checks authorizations; it never scans anything itself.",
    rules: "Only internal addresses (RFC 1918, CGNAT, documentation ranges) and .internal, .lan, .local, .home.arpa, .test, .example domains are accepted. Ownership proof for public addresses is not implemented yet, so they are refused.",
    fourEyes: "Four-eyes rule: the administrator who drafts an authorization cannot approve it. A different administrator must approve.",
    list: "Authorizations", empty: "No authorizations yet.",
    owner: "Asset owner", basis: "Legal basis", period: "Valid", window: "Time window (UTC)", rps: "Rate limit (req/s)",
    include: "In scope", exclude: "Exclusions", evidence: "Document SHA-256", notes: "Notes",
    createdBy: "Drafted by", approvedBy: "Approved by", revokedBy: "Revoked by", reason: "Reason", none: "—",
    create: {
      title: "New authorization (draft)", name: "Title", owner: "Asset owner (organization or department)", basis: "Legal basis",
      from: "Valid from (UTC)", to: "Valid to (UTC)", windowStart: "Window start (optional)", windowEnd: "Window end (optional)", rps: "Maximum requests per second",
      include: "Targets: one IP, CIDR or internal domain per line", exclude: "Exclusions (optional)",
      evidence: "SHA-256 of the signed document (optional; the file is not stored)", notes: "Notes (optional)",
      attest: "I confirm there is written permission to test these targets", submit: "Create draft", pending: "Saving…",
    },
    approve: "Approve", approveAttest: "I have reviewed the authorization document", revoke: "Revoke", revokeReason: "Reason for revoking", delete: "Delete draft",
    viewer: "Only administrators create, approve and revoke authorizations.",
    check: { title: "Check a target", target: "IP, CIDR or domain", submit: "Check", allowed: "Authorized", denied: "Not authorized",
      note: "Every future assessment tool must pass exactly this check before it runs." },
    events: "Audit history",
    statuses: { draft: "Draft", scheduled: "Scheduled", active: "Active", expired: "Expired", revoked: "Revoked" },
    bases: { own_assets: "Our own assets", written_contract: "Written contract", internal_policy: "Internal policy" },
    actions: { created: "Created", approved: "Approved", revoked: "Revoked", deleted: "Deleted", checked: "Checked" },
    reasons: { authorized: "Inside an active, approved authorization", not_in_scope: "Not inside any authorization", excluded: "Listed as an exclusion",
      outside_window: "Outside the allowed time window", expired: "The authorization has expired", not_yet_valid: "The authorization has not started",
      revoked: "The authorization was revoked", not_approved: "The authorization is not approved yet", invalid: "Not a valid address or domain",
      public_address: "Public address: ownership not verified", public_hostname: "Public domain: ownership not verified", too_broad: "Range too broad (larger than /16 for IPv4 or /64 for IPv6)" },
    errors: { invalid: "One of the targets is not valid.", public_address: "Public IP addresses are not accepted.", public_hostname: "Only internal domains are accepted.",
      too_broad: "The range is too broad.", invalid_period: "The end must be after the start.", period_too_long: "The period may not exceed 366 days.",
      already_expired: "The end time has already passed.", invalid_window: "Enter both window times or leave both empty.",
      exclusion_outside_scope: "Each exclusion must belong to a target in scope.", four_eyes: "The administrator who drafted it cannot approve it.",
      not_draft: "Only drafts can be approved or deleted.", already_revoked: "The authorization is already revoked.", error: "The action failed." },
    saved: "Saved.",
  },
} satisfies Record<Locale, unknown>;

export type ScopeAuthorization = {
  id: string; title: string; target_owner: string; legal_basis: (typeof legalBases)[number]; evidence_sha256: string | null; notes: string;
  valid_from: string; valid_to: string; max_rps: number; window_start: string | null; window_end: string | null;
  state: "draft" | "approved" | "revoked"; status: (typeof scopeStatuses)[number]; include: string[]; exclude: string[];
  created_by: string | null; approved_by: string | null; revoked_by: string | null; revoke_reason: string | null;
};
