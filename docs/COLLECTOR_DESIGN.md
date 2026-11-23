# Kelajakdagi collector dizayni

Sprint 3 faqat xotiradagi fixture’larni hisoblaydi. Quyidagi dizayn keyingi, alohida tasdiqlanadigan pilot uchun mo‘ljallangan.

- Har bir collector operator tasdiqlagan bitta tashkilot va obyektga ro‘yxatdan o‘tkaziladi. Bir martalik, muddati cheklangan enrollment tasdig‘i va bekor qilinadigan identifikatsiya ishlatiladi. Collector boshqaruv servisiga o‘zi TLS orqali ulanadi. Kiruvchi boshqaruv porti talab qilinmaydi.
- Ruxsat sukutda yopiq. Operator aktivlar va CIDR doirasini alohida tasdiqlaydi. Allowlist, bloklangan manzillar va tashkilot chegarasi birgalikda tekshiriladi. Rejaga doir o‘zgarishlar auditlanadi. Dry-run faqat qamrov ro‘yxatini ko‘rsatadi.
- Collector, tashkilot va qurilma uchun ish limiti, parallelizm chegarasi va timeout belgilanadi. Natijalar cheklangan mahalliy navbat bilan, qayta yuborishda takroriy yozuvning oldini oluvchi identifikator orqali yetkaziladi. Operator collector ishini to‘xtatishi yoki ro‘yxatdan chiqarishi mumkin.
- ICMP va SNMPv3 modullari alohida ruxsatga bog‘lanadi. SNMPv3 autentifikatsiya va shifrlash bilan ishlashi kerak. Sirlar mahalliy secret store orqali olinadi va markaziy kuzatuv ma’lumotlariga qo‘shilmaydi.
- Pilotdan oldin laboratoriyada tashkilotlararo ajratish, bekor qilingan enrollment, qamrovdan tashqaridagi topshiriqni rad etish, kvotalar va audit tekshiriladi. Real muhitda sinov faqat yozma tasdiqdan keyin boshlanadi.
