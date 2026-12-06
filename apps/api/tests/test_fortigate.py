import io
import json
import unittest
from unittest import mock

from sentinel_api import fortigate, telegram_bot

SAMPLE = (
    'date=2026-10-05 time=18:26:38 devname="FGT-HQ" devid="FG100F" logid="0720018432" type="anomaly" '
    'subtype="anomaly" level="alert" severity="critical" srcip=178.64.174.46 srccountry="Russian Federation" '
    'srcport=6881 dstip=203.0.113.10 dstport=54305 proto=17 service="udp/54305" count=21 action="clear_session" '
    'attack="udp_flood" msg="anomaly: udp_flood, 301 > threshold 300, repeats 21 times since last log, pps 283 of prior second"'
)


class ParseTests(unittest.TestCase):
    def test_anomaly(self):
        e = fortigate.attack(SAMPLE)
        self.assertEqual(e["time"], "2026-10-05 18:26:38")
        self.assertEqual(
            (e["kind"], e["severity"], e["attack"]),
            ("anomaly", "critical", "udp_flood"),
        )
        self.assertEqual(
            (e["src_ip"], e["src_port"], e["dst_port"], e["proto"]),
            ("178.64.174.46", 6881, 54305, 17),
        )
        self.assertEqual(
            (e["repeats"], e["action"], e["service"]),
            (21, "clear_session", "udp/54305"),
        )
        self.assertEqual(e["src_country"], "Russian Federation")
        self.assertIn("fortiguard.com", e["fortiguard"])

    def test_repeats_from_message_and_ips(self):
        e = fortigate.attack(
            'type="utm" subtype="ips" severity="high" srcip=10.1.1.5 attack="SQL.Injection" '
            'ref="https://www.fortiguard.com/encyclopedia/ips/15621" msg="repeats 4 times"'
        )
        self.assertEqual((e["kind"], e["severity"], e["repeats"]), ("ips", "high", 4))
        self.assertEqual(
            e["fortiguard"], "https://www.fortiguard.com/encyclopedia/ips/15621"
        )

    def test_not_attacks(self):
        for line in (
            'type="traffic" subtype="forward" srcip=1.2.3.4',
            'subtype="anomaly" attack="x"',
            "plain text log",
            'subtype="ips" srcip=1.2.3.4 ref="javascript:alert(1)"',
        ):
            e = fortigate.attack(line)
            self.assertTrue(
                e is None
                or e["fortiguard"].startswith("https://www.fortiguard.com/search"),
                line,
            )

    def test_public_ip(self):
        self.assertEqual(fortigate.public_ip("178.64.174.46"), "178.64.174.46")
        for value in (
            "10.0.0.1",
            "192.168.1.1",
            "127.0.0.1",
            "nonsense",
            None,
            "100.64.0.1",
        ):
            self.assertIsNone(fortigate.public_ip(value))


class ReputationTests(unittest.TestCase):
    def test_off_without_key_and_never_private(self):
        opener = mock.Mock()
        with mock.patch.dict("os.environ", {"IPHUB_API_KEY": ""}):
            self.assertIsNone(fortigate.reputation("178.64.174.46", opener))
        with mock.patch.dict("os.environ", {"IPHUB_API_KEY": "k"}):
            self.assertIsNone(fortigate.reputation("10.0.0.1", opener))
        opener.assert_not_called()

    def test_lookup(self):
        body = io.BytesIO(
            json.dumps(
                {"block": 0, "isp": "ROSTELECOM-AS", "countryCode": "RU"}
            ).encode()
        )
        opener = mock.MagicMock()
        opener.return_value.__enter__.return_value = body
        redis = mock.MagicMock()
        redis.__enter__.return_value.get.return_value = None
        with (
            mock.patch.dict("os.environ", {"IPHUB_API_KEY": "k"}),
            mock.patch.object(fortigate, "connect_redis", return_value=redis),
        ):
            rep = fortigate.reputation("178.64.174.46", opener)
        self.assertEqual(
            rep, {"kind": "residential", "isp": "ROSTELECOM-AS", "country": "RU"}
        )
        request = opener.call_args.args[0]
        self.assertEqual(request.full_url, "https://v2.api.iphub.info/ip/178.64.174.46")


class RenderTests(unittest.TestCase):
    def test_owner_layout(self):
        e = fortigate.attack(SAMPLE)
        text = telegram_bot.render_attack(
            e,
            "uz",
            "Firewall",
            {"kind": "residential", "isp": "ROSTELECOM-AS", "country": "RU"},
            "ok",
        )
        for part in (
            "FORTIGATE HUJUM OGOHLANTIRISHI",
            "📅 Vaqt: 2026-10-05 18:26:38",
            "🔖 Tur: ANOMALY",
            "🔴 Daraja: CRITICAL",
            "💀 Hujumchi IP: <code>178.64.174.46</code>",
            "🌍 Mamlakat: Russian Federation",
            "🔌 Src port: 6881",
            "🔥 Maqsad: Firewall",
            "🔌 Dst port: 54305",
            "🏷 Nomi: udp_flood",
            "🛠 Servis: udp/54305",
            "📡 Proto: 17",
            "🔢 Takror: 21 marta",
            "🎬 Harakat: clear_session",
            "pps 283 of prior second",
            ">FortiGuard</a>",
            "✅ Oddiy IP (VPN/Proxy emas)",
            "🏢 ISP: ROSTELECOM-AS",
            "🌍 Mamlakat: RU",
            ">IPHub</a>",
        ):
            self.assertIn(part, text)
        self.assertNotIn("203.0.113.10", text)

    def test_escaped_and_states(self):
        e = fortigate.attack(SAMPLE.replace('attack="udp_flood"', 'attack="<b>x</b>"'))
        for locale in ("uz", "ru", "en"):
            for state in ("off", "private", "fail"):
                text = telegram_bot.render_attack(e, locale, "Firewall", None, state)
                self.assertNotIn("<b>x</b>", text)
                self.assertIn(telegram_bot.T[locale]["rep_" + state], text)

    def test_levels_and_target(self):
        self.assertTrue(telegram_bot.wanted("high", "critical"))
        self.assertFalse(telegram_bot.wanted("critical", "high"))
        self.assertFalse(telegram_bot.wanted("off", "critical"))
        self.assertTrue(telegram_bot.wanted("all", "low"))
        e = fortigate.attack(SAMPLE)
        self.assertEqual(
            telegram_bot.target_name(e, "10.0.0.1", {"203.0.113.10": "Web edge"}, "uz"),
            "Web edge",
        )
        self.assertEqual(telegram_bot.target_name(e, "10.0.0.1", {}, "uz"), "FGT-HQ")

    def test_settings_button_cycles(self):
        link = {"locale": "uz", "mode": "easy", "notify": True, "attacks": "high"}
        rows = telegram_bot.settings_keyboard(link)["inline_keyboard"]
        button = rows[3][0]
        self.assertEqual(button["callback_data"], "a:all")
        self.assertIn("kritik + yuqori", button["text"])


class NoticeTests(unittest.TestCase):
    def connection(self, rows, newest=50):
        c = mock.MagicMock()

        def execute(sql, params=None):
            result = mock.MagicMock()
            if "max(id)" in sql:
                result.fetchone.return_value = (newest,)
            elif "FROM syslog_messages" in sql:
                result.fetchall.return_value = rows
            elif "FROM assets" in sql:
                result.fetchall.return_value = []
            return result

        c.execute.side_effect = execute
        return c

    def link(self, **extra):
        return {
            "org_id": "o",
            "account_id": "a",
            "chat_id": 7,
            "locale": "uz",
            "attacks": "high",
            "syslog_cursor": 10,
            **extra,
        }

    def test_first_run_starts_from_now(self):
        c = self.connection([(11, "10.0.0.1", SAMPLE)])
        self.assertEqual(
            telegram_bot.attack_notices(c, self.link(syslog_cursor=None)), []
        )

    def test_sends_once_per_attacker(self):
        redis = mock.MagicMock()
        seen = set()
        redis.__enter__.return_value.set.side_effect = lambda key, *a, **k: (
            not (key in seen or seen.add(key))
        )
        rows = [
            (11, "10.0.0.1", SAMPLE),
            (12, "10.0.0.1", SAMPLE),
            (13, "10.0.0.1", "type=traffic srcip=1.1.1.1"),
        ]
        with (
            mock.patch.object(telegram_bot, "connect_redis", return_value=redis),
            mock.patch.dict("os.environ", {"IPHUB_API_KEY": ""}),
        ):
            out = telegram_bot.attack_notices(self.connection(rows), self.link())
        self.assertEqual(len(out), 1)
        self.assertIn("IPHub kaliti sozlanmagan", out[0])

    def test_level_filters(self):
        redis = mock.MagicMock()
        redis.__enter__.return_value.set.return_value = True
        medium = SAMPLE.replace('severity="critical"', 'severity="medium"')
        with mock.patch.object(telegram_bot, "connect_redis", return_value=redis):
            out = telegram_bot.attack_notices(
                self.connection([(11, "x", medium)]), self.link()
            )
        self.assertEqual(out, [])


if __name__ == "__main__":
    unittest.main()
