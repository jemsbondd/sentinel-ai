"""Built-in incident response playbooks: human checklists organised by the NIST SP 800-61 phases.
Sentinel never executes a step; a person performs it and ticks it off, and every tick is audited."""

PHASES = ("detect", "contain", "eradicate", "recover", "lessons")


def step(phase: str, en: str, uz: str) -> dict:
    if phase not in PHASES:
        raise ValueError(phase)
    return {"phase": phase, "en": en, "uz": uz}


PLAYBOOKS: dict[str, dict] = {
    "phishing": {
        "title": {"en": "Phishing email", "uz": "Fishing xat"},
        "techniques": ["T1566", "T1204", "T1078"],
        "steps": [
            step(
                "detect",
                "Collect the original email with full headers; do not forward it as an attachment to users",
                "Asl xatni to‘liq sarlavhalari bilan oling; uni foydalanuvchilarga ilova qilib yubormang",
            ),
            step(
                "detect",
                "Identify every recipient and who clicked a link or opened an attachment",
                "Barcha qabul qiluvchilarni va kim havolani bosgani yoki ilovani ochganini aniqlang",
            ),
            step(
                "contain",
                "Block the sender domain and the linked URLs on the mail gateway and web proxy",
                "Yuboruvchi domen va havolalarni pochta shlyuzi va web-proksida bloklang",
            ),
            step(
                "contain",
                "Reset passwords and revoke sessions of users who entered credentials",
                "Parolini kiritgan foydalanuvchilarning parolini almashtiring va sessiyalarini bekor qiling",
            ),
            step(
                "eradicate",
                "Remove the email from all mailboxes",
                "Xatni barcha pochta qutilaridan o‘chiring",
            ),
            step(
                "recover",
                "Check sign-in logs of affected accounts for the next 7 days",
                "Zarar ko‘rgan hisoblarning kirish loglarini keyingi 7 kun kuzating",
            ),
            step(
                "lessons",
                "Share a short awareness note with staff",
                "Xodimlarga qisqa ogohlantirish xabarini yuboring",
            ),
        ],
    },
    "ransomware": {
        "title": {"en": "Ransomware", "uz": "Ransomware (shifrlovchi zararli dastur)"},
        "techniques": ["T1486", "T1490", "T1489", "T1021"],
        "steps": [
            step(
                "detect",
                "Record the ransom note, file extension and first affected host; do not pay or contact the attacker",
                "Talab xati, fayl kengaytmasi va birinchi zararlangan hostni qayd eting; to‘lamang va hujumchi bilan bog‘lanmang",
            ),
            step(
                "contain",
                "Disconnect affected hosts from the network; keep them powered on for evidence",
                "Zararlangan hostlarni tarmoqdan uzing; dalil uchun o‘chirmang",
            ),
            step(
                "contain",
                "Disable accounts used by the attacker and block lateral remote access (RDP, SMB) between segments",
                "Hujumchi ishlatgan hisoblarni o‘chiring va segmentlar orasidagi RDP, SMB kirishni yoping",
            ),
            step(
                "contain",
                "Protect backups: take them offline and verify they are not encrypted",
                "Zaxira nusxalarni himoyalang: tarmoqdan uzing va shifrlanmaganini tekshiring",
            ),
            step(
                "eradicate",
                "Rebuild affected systems from trusted images; do not decrypt in place",
                "Zararlangan tizimlarni ishonchli obrazdan qayta o‘rnating; joyida tiklashga urinmang",
            ),
            step(
                "recover",
                "Restore data from verified backups and monitor restored hosts closely",
                "Ma’lumotni tekshirilgan zaxiradan tiklang va tiklangan hostlarni diqqat bilan kuzating",
            ),
            step(
                "lessons",
                "Report to management and, where required, to the regulator",
                "Rahbariyatga va talab qilinsa, nazorat organiga xabar bering",
            ),
        ],
    },
    "malware": {
        "title": {"en": "Malware on a host", "uz": "Hostdagi zararli dastur"},
        "techniques": ["T1204", "T1059", "T1547", "T1071"],
        "steps": [
            step(
                "detect",
                "Record the alert, file hash and process path",
                "Alert, fayl xeshi va jarayon yo‘lini qayd eting",
            ),
            step(
                "contain",
                "Isolate the host from the network",
                "Hostni tarmoqdan ajrating",
            ),
            step(
                "detect",
                "Search other hosts for the same hash or network indicators",
                "Boshqa hostlarda shu xesh yoki tarmoq belgilarini qidiring",
            ),
            step(
                "eradicate",
                "Remove the malware or re-image the host",
                "Zararli dasturni o‘chiring yoki hostni qayta o‘rnating",
            ),
            step(
                "recover",
                "Return the host to service and watch it for 72 hours",
                "Hostni ishga qaytaring va 72 soat kuzating",
            ),
            step(
                "lessons",
                "Record how it arrived and which control should have stopped it",
                "U qanday kirgani va qaysi nazorat uni to‘xtatishi kerak edi — qayd eting",
            ),
        ],
    },
    "account": {
        "title": {"en": "Compromised account", "uz": "Buzilgan hisob"},
        "techniques": ["T1078", "T1110", "T1098", "T1136"],
        "steps": [
            step(
                "detect",
                "Confirm unusual sign-ins (time, location, device) with the account owner",
                "G‘ayrioddiy kirishlarni (vaqt, joy, qurilma) hisob egasi bilan tasdiqlang",
            ),
            step(
                "contain",
                "Reset the password, revoke sessions and tokens, require MFA",
                "Parolni almashtiring, sessiya va tokenlarni bekor qiling, MFA talab qiling",
            ),
            step(
                "detect",
                "Review what the account accessed and changed during the suspicious period",
                "Shubhali davrda hisob nimaga kirgani va nimani o‘zgartirganini ko‘rib chiqing",
            ),
            step(
                "eradicate",
                "Remove accounts, mail rules or keys the attacker created",
                "Hujumchi yaratgan hisoblar, pochta qoidalari yoki kalitlarni o‘chiring",
            ),
            step(
                "recover",
                "Restore changed permissions and data",
                "O‘zgartirilgan ruxsatlar va ma’lumotlarni tiklang",
            ),
            step(
                "lessons",
                "Check whether the password was reused elsewhere",
                "Parol boshqa joyda ham ishlatilganini tekshiring",
            ),
        ],
    },
    "ddos": {
        "title": {"en": "Denial of service", "uz": "Xizmatdan chiqarish (DoS/DDoS)"},
        "techniques": ["T1498", "T1499"],
        "steps": [
            step(
                "detect",
                "Confirm the outage is an attack: traffic volume, sources and target service",
                "Uzilish hujum ekanini tasdiqlang: trafik hajmi, manbalar va nishon xizmat",
            ),
            step(
                "contain",
                "Contact the internet provider or DDoS protection service",
                "Internet provayder yoki DDoS himoya xizmati bilan bog‘laning",
            ),
            step(
                "contain",
                "Apply rate limits or filtering upstream, not only on the affected server",
                "Tezlik chegarasi yoki filtrlashni faqat serverda emas, yuqori bosqichda qo‘llang",
            ),
            step(
                "recover",
                "Bring services back gradually and watch capacity",
                "Xizmatlarni bosqichma-bosqich qaytaring va quvvatni kuzating",
            ),
            step(
                "lessons",
                "Record peak traffic and time to mitigate",
                "Eng yuqori trafik va bartaraf etish vaqtini qayd eting",
            ),
        ],
    },
    "data_leak": {
        "title": {"en": "Data leak", "uz": "Ma’lumot sizib chiqishi"},
        "techniques": ["T1567", "T1048", "T1041", "T1052"],
        "steps": [
            step(
                "detect",
                "Identify what data left, how much, and through which channel",
                "Qanday ma’lumot, qancha va qaysi kanal orqali chiqqanini aniqlang",
            ),
            step(
                "contain",
                "Close the channel: revoke the share link, block the destination, disable the account",
                "Kanalni yoping: ulashish havolasini bekor qiling, manzilni bloklang, hisobni o‘chiring",
            ),
            step(
                "detect",
                "Preserve logs and evidence for legal review",
                "Huquqiy ko‘rib chiqish uchun log va dalillarni saqlang",
            ),
            step(
                "recover",
                "Inform data owners and, where the law requires, affected people and the regulator",
                "Ma’lumot egalarini va qonun talab qilsa, zarar ko‘rganlar va nazorat organini xabardor qiling",
            ),
            step(
                "lessons",
                "Add a DLP rule or access restriction to prevent repetition",
                "Takrorlanmasligi uchun DLP qoidasi yoki kirish cheklovini qo‘shing",
            ),
        ],
    },
}


def catalog() -> list[dict]:
    return [{"key": key, **value} for key, value in PLAYBOOKS.items()]
