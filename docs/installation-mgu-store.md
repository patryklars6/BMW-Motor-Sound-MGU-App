# Installation über GitHub und MGU Store

**Aktuelle Version: LUXO Motor Sound 0.5.0 (Fahrzeugtest, ID7).** App-ID `patryklars6_motor_sound`, gespeicherte Einstellungen und der Audio-Dienst 0.4.1 bleiben erhalten. Die vollständige Installation und Lautsprecherausgabe auf der echten BMW-MGU sind noch nicht bestätigt.

1. Im bereits installierten Community-MGU-Store die Quelle **patryklars6/BMW-Motor-Sound-MGU-App** aktualisieren.
2. Den Branch der bestehenden Installation beibehalten.
3. Bei LUXO Motor Sound Version **0.5.0** prüfen und **Aktualisieren** wählen. Keine Deinstallation.
4. Der Store plant die Abhängigkeiten: **mgu-python >= 1.0.2 → luxo-motor-audio >= 0.4.1 → vorhandene App**. Ausreichende installierte Versionen werden übersprungen. Fehlt eine nötige Laufzeit in Installation und Quellen, verweigert der Store den Plan.
5. Das Audio-Tool richtet PCM-Ausgabe und unabhängige Diagnose/USB-Export automatisch ein. Keine manuelle Dienstinstallation. Reguläre Store-Hinweise zum nächsten Head-Unit-Start beachten.
6. Im Stand die App öffnen. Bei kompatiblem Touch-Renderer öffnet sich das Cockpit automatisch; sonst bleibt das native BMW-Menü verfügbar. Bei **Studio entdecken** eines der 24 synthetischen Profile auswählen. Die bestehende Aufnahmebank ist beim Update weiterhin Standard.
7. Bei fehlendem Ton **BMW-Menü → Audio-Diagnose → Diagnose aktualisieren** öffnen und Dienstversion/Fehler prüfen. Den leisen Kanaltest nur bei Motor aus, gemessener Geschwindigkeit 0 und P durchführen. Echte frische RPM/Motorwerte und ein gewähltes Profil sind für Motorsound erforderlich.
8. Der bisherige BMW-Medienmodus ist Stereo, ersetzt die Musikquelle und folgt der BMW-Lautstärke. Er wird bewusst über **Audiomodus einrichten → BMW-Medienquelle einrichten** ausgewählt. Der bisherige Mischpfad bleibt erhalten.

## Optionaler CarPlay-Mix
- Nur mit vorhandener kompatibler Equalizer-DSP-Version 0.4.2 aus [NamelsMissing/mgu-apps](https://github.com/NamelsMissing/mgu-apps).
- Equalizer-CarPlay-Funktion aktivieren, andere Active-Sound-Ausgabe beenden und in LUXO unter Lautstärke/Audio den Ausgabepfad CarPlay Mix wählen.
- Laufende CarPlay-Musik und aktiver Filter sind erforderlich; auf andere Audioquellen ist das nicht übertragbar. Bei Störungen zum bisherigen Ausgabepfad zurückkehren oder Motorsound ausschalten.
- LUXO ändert keine Firmware oder Filterkonfiguration.

**Ausschließlich Installation über die bestehende GitHub-Quelle im MGU Store. Keine ZIP-/USB-Installation und keine manuelle Diensteinrichtung.** USB ist nur für Diagnoseberichte vorgesehen. Erste Tests ausschließlich im Stand und mit geringer Lautstärke. Software-Tests sind kein Fahrzeugtest.

[README](../README.md) · [Audiopfad und Grenzen](audiopfad-0.4.0.md) · [Fahrzeugdiagnose](diagnosebericht-bmw.md)

Bei der Meldung **Audiodatei fehlt** in Verbindung mit einem optionalen Aufnahme-Paket in **Einstellungen → Motorsound → Aufnahme-Paket** die Einstellung **Mitgeliefert** wählen. Für die weitere Prüfung in **Audio-Diagnose** den Bericht auf USB exportieren oder **Ausgabehindernis** und die angezeigte App-Version fotografieren.

0.4.1 ergänzt die eigenen Recovery-Manager-Dienstregistrierungen. Ein neuer Eintrag wird gegebenenfalls erst beim regulären nächsten Head-Unit-Start geladen; keine manuelle Diensteinrichtung und kein Umgehen des Recovery Managers. [Fahrzeugdiagnose und Reparatur](reparatur-0.4.1.md).
