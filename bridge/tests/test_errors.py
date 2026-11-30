"""Catena di classificazione degli errori (docs/ux.md §8). Logica pura: nessun backend."""
import unittest

from bridge.errors import classify_route_error, classify_auth_error, is_favourite_label_warning, safe_text

P = "Percorso troppo fuori da Milano: "


class RouteErrors(unittest.TestCase):
    def check(self, text, code, retryable):
        err = classify_route_error(text)
        self.assertEqual(err.code, code, text)
        self.assertEqual(err.retryable, retryable, text)

    def test_missing_point(self):
        self.check("Seleziona un indirizzo valido per from", "from_missing", False)
        self.check("Seleziona un indirizzo valido per to", "to_missing", False)
        self.check("Coordinate non valide per from", "from_missing", False)
        self.check("Coordinate non valide per to", "to_missing", False)

    def test_favourite_invalid(self):
        self.check("Preferito FROM non valido.", "from_favourite_invalid", False)
        self.check("Preferito TO non valido.", "to_favourite_invalid", False)

    def test_classify_after_prefix_not_by_prefix(self):
        self.check(P + "Impossibile calcolare questo percorso con OTP!", "no_transit_route", False)
        self.check(P + "ORS non ha trovato nessun percorso pedonale tra i due punti indicati.", "no_walk_route", False)
        self.check(P + "La richiesta a ORS è troppo grande (413)", "route_too_large", False)
        self.check(P + "⚠️ Attenzione: La variabile d'ambiente ORS_API_KEY non è impostata", "walk_service_config", True)
        self.check(P + "Chiave API ORS non valida (401)", "walk_service_config", True)
        self.check(P + "Accesso negato da ORS (403)", "walk_service_config", True)
        self.check(P + "Errore HTTP da ORS (502): boh", "walk_service_unavailable", True)
        self.check(P + "Errore imprevisto durante la comunicazione con ORS: timeout", "walk_service_unavailable", True)
        self.check(P + "Richiesta non valida inviata a ORS (400): x", "route_invalid", False)
        # prefisso con testo sconosciuto: non si deve indovinare "fuori area"
        self.check(P + "qualcosa di nuovo", "unknown", True)

    def test_other_prefixes(self):
        self.check("OTP non è raggiungibile al momento.", "otp_unavailable", True)
        self.check("Errore generico durante il routing: boom\nDettagli: Traceback ...", "routing_failed", True)
        self.check("Errore nel rendering della mappa: x", "map_render_failed", True)
        self.check("Errore imprevisto: x", "unknown", True)
        self.check("Non trovo OTP_routing.py: x", "unknown", True)
        self.check("", "unknown", True)

    def test_label_warnings_are_not_errors(self):
        self.assertEqual(is_favourite_label_warning("Label FROM già esistente tra i preferiti."), "from")
        self.assertEqual(is_favourite_label_warning("Label TO già esistente tra i preferiti."), "to")
        self.assertIsNone(is_favourite_label_warning("Preferito TO non valido."))


class AuthErrors(unittest.TestCase):
    def test_login_single_message(self):
        self.assertEqual(classify_auth_error("Utente non trovato.").code, "invalid_credentials")
        self.assertEqual(classify_auth_error("Password errata.").code, "invalid_credentials")

    def test_signup(self):
        self.assertEqual(classify_auth_error("Username già esistente.").code, "username_taken")
        self.assertEqual(classify_auth_error("Email già esistente.").code, "email_taken")
        self.assertEqual(classify_auth_error("Username, email e password sono obbligatori.").code, "missing_fields")
        self.assertEqual(classify_auth_error("Errore database: UNIQUE").code, "signup_failed")
        self.assertEqual(classify_auth_error("???").code, "unknown")


class SafeText(unittest.TestCase):
    def test_truncates_details(self):
        self.assertEqual(safe_text("Errore: x\nDettagli: Traceback (most recent call last)"), "Errore: x")
        self.assertEqual(safe_text("  ok  "), "ok")


if __name__ == "__main__":
    unittest.main()
