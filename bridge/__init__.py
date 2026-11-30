"""Ponte /api/v1 tra il frontend e il backend del team (ADR-002, ADR-003).

Il ponte NON modifica e NON duplica la logica del backend: esegue le viste originali di
`app/main.py` e traduce il loro esito (template, contesto, messaggi flash, chiamate alla mappa)
in JSON versionato.
"""
API_VERSION = "1"
