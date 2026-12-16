# Installation über GitHub und MGU Store

**Aktuelle Version: LUXO Motor Sound 0.5.3 (Fahrzeugtest, ID7).** App-ID `patryklars6_motor_sound`, gespeicherte Einstellungen und der Audio-Dienst 0.4.1 bleiben erhalten. Die vollständige Installation und Lautsprecherausgabe auf der echten BMW-MGU sind noch nicht bestätigt.

1. Im bereits installierten Community-MGU-Store die Quelle **patryklars6/BMW-Motor-Sound-MGU-App** aktualisieren.
2. Den Branch der bestehenden Installation beibehalten.
3. Bei LUXO Motor Sound Version **0.5.3** prüfen und **Aktualisieren** wählen. Keine Deinstallation.
4. Der Store plant die Abhängigkeiten: **mgu-python >= 1.0.2 → luxo-motor-audio >= 0.4.1 → vorhandene App**. Ausreichende installierte Versionen werden übersprungen. Fehlt eine nötige Laufzeit in Installation und Quellen, verweigert der Store den Plan.
5. Das Audio-Tool richtet PCM-Ausgabe und unabhängige Diagnose/USB-Export automatisch ein. Keine manuelle Dienstinstallation. Reguläre Store-Hinweise zum nächsten Head-Unit-Start beachten.
6. Im Stand die App öffnen. Bei kompatiblem Touch-Renderer öffnet sich das Cockpit automatisch; sonst bleibt das native BMW-Menü verfügbar. Bei **Studio entdecken** **Real V8 · NOVITEC** (Aufnahmeklang) oder eines der 24 synthetischen Profile auswählen. Die bestehende Aufnahmebank ist beim Update weiterhin Standard.
7. Bei fehlendem Ton **Audio einrichten** auf der Startseite oder **Audio-Diagnose → Audio einrichten** öffnen. Die Startseiten-Taste führt die automatische Audiowegprüfung aus. Sie verwendet einen bereits freigegebenen separaten Mischpfad oder den kompatiblen, bereit gemeldeten CarPlay-Mix, sofern kein anderer Produzent aktiv ist. Wenn keine Mischroute erkannt wird, die Geräte und die lesende Audiowegprüfung ansehen; keinen unbekannten OEM-Ausgang freigeben. Diagnosebericht exportieren. Die App kann nicht aus einem erfolgreichen Socket-Open auf hörbaren Lautsprecherton schließen. Den leisen Kanaltest nur bei Motor aus, gemessener Geschwindigkeit 0 und P durchführen. Echte frische RPM/Motorwerte und ein gewähltes Profil sind für Motorsound erforderlich.
8. Der bisherige BMW-Medienmodus ist Stereo, ersetzt die Musikquelle und folgt der BMW-Lautstärke. Er wird bewusst über **Audiomodus einrichten → BMW-Medienquelle einrichten** ausgewählt. Der bisherige Mischpfad bleibt erhalten.

## Lautsprecher
Die Vorlagen „Motor vorn / Auspuff hinten“, „Vorn betont“, „Hinten betont“ und „MATCH Touring“ verwenden die PCM-Matrix des Motorsounds; „Individuell“ bietet separate Vorn-, Hinten- und Center-Verstärkungen. Individuelle Regler bleiben beim Vorlagenwechsel gespeichert. Vorn/Hinten benötigt 4 bzw. 5 PCM-Kanäle, Center 5. Physische Zuordnung muss mit einem freigegebenen Pfad im Stand geprüft werden. Stereo (einschließlich CarPlay) erlaubt lediglich Links/Rechts; RAM und MATCH-DSP verteilen diesen Ausgang selbst. Die App schreibt keine DSP-Konfiguration.

## Musik / Motorsound einstellen
Im Cockpit **Mix: Leise / Mittel / Kräftig** antippen, oder im BMW-Menü **Lautstärke und Audio → Musik / Motorsound** einstellen. Hintergrund ist standardmäßig 50 % der eingestellten Motorsound-Verstärkung, Ausgewogen 78 %, Kräftig 100 %. App-Pegel, Pegelgrenze und Real-V8-EQ-Werte sind getrennt regelbar. Das Musiksignal und dessen Pegel werden nicht gemessen oder verändert; die relative Lautheit muss im Fahrzeug eingestellt werden.

Die Real-V8-Aufnahme enthält gemeinsam aufgenommenen Motor und Auspuff. Die EQ-Anteile sind keine separaten Tonspuren. RPM-Anker der Quelldateien sind Schätzungen; die laufende App verwendet frische reale Fahrzeugsignale.

## Optionaler CarPlay-Mix
- Nur mit vorhandener kompatibler Equalizer-DSP-Version 0.4.2 aus [NamelsMissing/mgu-apps](https://github.com/NamelsMissing/mgu-apps).
- Equalizer-CarPlay-Funktion aktivieren, andere Active-Sound-Ausgabe beenden und in LUXO unter Lautstärke/Audio den Ausgabepfad CarPlay Mix wählen.
- Laufende CarPlay-Musik und aktiver Filter sind erforderlich; auf andere Audioquellen ist das nicht übertragbar. Bei Störungen zum bisherigen Ausgabepfad zurückkehren oder Motorsound ausschalten.
- LUXO ändert keine Firmware oder Filterkonfiguration.

**Ausschließlich Installation über die bestehende GitHub-Quelle im MGU Store. Keine ZIP-/USB-Installation und keine manuelle Diensteinrichtung.** USB ist nur für Diagnoseberichte vorgesehen. Erste Tests ausschließlich im Stand und mit geringer Lautstärke. Software-Tests sind kein Fahrzeugtest.

[README](../README.md) · [Audiopfad und Grenzen](audiopfad-0.4.0.md) · [Fahrzeugdiagnose](diagnosebericht-bmw.md)

Bei der Meldung **Audiodatei fehlt** in Verbindung mit einem optionalen Aufnahme-Paket in **Einstellungen → Motorsound → Aufnahme-Paket** die Einstellung **Mitgeliefert** wählen. Für die weitere Prüfung in **Audio-Diagnose** den Bericht auf USB exportieren oder **Ausgabehindernis** und die angezeigte App-Version fotografieren.

0.4.1 ergänzt die eigenen Recovery-Manager-Dienstregistrierungen. Ein neuer Eintrag wird gegebenenfalls erst beim regulären nächsten Head-Unit-Start geladen; keine manuelle Diensteinrichtung und kein Umgehen des Recovery Managers. [Fahrzeugdiagnose und Reparatur](reparatur-0.4.1.md).
