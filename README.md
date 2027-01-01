[Deutsch](README.md) · [English](README.en.md) · [Русский](README.ru.md)

# Zustände, Zeit und Varianten · Interaktiver Funktionsraum

[HALVETH und LUCINETA](https://github.com/Juri-Halveth/halveth-forschungslabor/blob/main/SYSTEME.md) · [Arbeitsprotokoll](https://juri-halveth.github.io/halveth-scarlet/entities/worklog/) · [Funktionen nachschlagen](https://juri-halveth.github.io/halveth-scarlet/entities/)

Gib einen kurzen Text ein, erzeuge eine Variante und spiele die gespeicherten Schritte noch einmal ab. Daneben kannst du eine Zellensimulation anhalten und beobachten, wie sich ihr Zustand mit jedem Schritt verändert. Beide Werkzeuge laufen in deinem Browser.

[**Funktionsraum direkt öffnen**](https://juri-halveth.github.io/halveth-scarlet/) · [Technische Demos](https://juri-halveth.github.io/halveth-scarlet/forschung/wegweiser/) · [Quellcode](https://github.com/Juri-Halveth/halveth-scarlet/tree/main)

**Stand und Grenze:** Eingabe, Varianten, Snapshots, Replay und JSON-Export sind lokal bedienbar. Die Replay-Prüfung gilt für das Textledger und seine Selbstkonsistenz; Zellbewegung und Signale sind ein Modell, keine Außenmessung. Die Einstiegsfläche lädt lokale Ressourcen und hat `connect-src 'none'`; dort gibt es weder Konten noch Wallet-Abfragen.

[Alte glTF-Arbeitskopien unter Windows prüfen und reparieren](docs/WINDOWS_GLTF_RECOVERY.md).

![HALVETH: verzweigte Zustände und Zellräume](assets/netz-starship-hero.svg)

[HALVETH-Projektübersicht](https://juri-halveth.github.io/arbeiten/) · [Starship Lab als optionales Experiment](https://juri-halveth.github.io/universum/)

## Direkt im Funktionsraum

1. **Keim:** Eigenen Text, Namen und Modell-Seed eingeben. Die Rohtexteingabe
   bleibt im bestehenden `GStar`-Ledger erhalten.
2. **Hülle:** Der Text erhält einen lokalen Zustand mit ID und Digest.
3. **Zeit:** `GStarLiving` berechnet Zellbewegung, Signale und Übergänge.
   Pause, Einzelschritt und Zurücksetzen bleiben direkt bedienbar.
4. **Entfaltung:** Einen bearbeiteten Text als neue Variante materialisieren.
   Der Elternzustand und die gebundene Ableitung bleiben erhalten.
5. **Beobachten / Snapshot / Replay:** Explizite Ledger-Operationen ausführen
   und das Textledger aus seinen Befehlen exakt rekonstruieren.
6. **JSON mitnehmen:** Das echte Textledger und der getrennte Zustand der
   Zellensimulation werden als Daten exportiert.

Die Einstiegsfläche lädt ausschließlich lokale Ressourcen und hat
`connect-src 'none'`. Es gibt dort keine Konten, Wallet-Abfragen oder
Ausführung eingegebener Programme. Die automatische Zellensimulation ist
auf 180 Sekunden Modellzeit begrenzt; der Textkern auf 48 Zustände und
128 Ereignisse. Ein neuer Keim startet einen neuen lokalen Lauf; exportierte
Daten bleiben unabhängig davon erhalten. Die Replay-Prüfung gilt für das
Textledger und dessen Selbstkonsistenz, nicht für äußere Wahrheit.

**Praktischer Einsatz:** Variantenvergleich, nachvollziehbare Prototypen,
Testplanung und interaktive Erklärungen. Wirtschaftlicher Nutzen braucht
jeweils einen konkreten Einsatz und eine Messung.

[Funktionsvertrag und Umstellung](docs/FUNCTION_ROOM.md)

## Weitere vorhandene Anwendungen

### [1001 · Entitäten als veränderbare Signaturen](entities/)

68 Profile, acht räumliche Grundformen und sechs frei gestaltete Koordinaten.
Stärken und offene Anschlüsse werden sichtbar; zwei Formen lassen sich
nebeneinander andocken. Im selben Raum bleiben die begehbaren Figuren erreichbar.

**Ausprobieren:** Profil wählen → „Signatur verändern“ → Gestalt oder Werte ändern.
Unter „Identität / Zeit / Verzweigung“ erhält FORK den Elternbranch;
CHECKPOINT und RESTORE merken beziehungsweise rekonstruieren Modellzustände.
Die Ereignisspur bleibt erhalten. Der JSON-Export enthält die gewählten
Koordinaten, Branches, Checkpoints und Ereignisse. Je Entität gelten die
sichtbaren Grenzen von 16 Branches und 128 Transitionen pro Sitzung.

Die Signaturen sind eigene Entwurfskoordinaten. Sie sind keine gemessenen
Persönlichkeitswerte. Figurenquellen und bestehende Rechte bleiben in den
jeweiligen Dossiers zugeordnet. [Deadpool als Continuity-Experiment](docs/entities/deadpool.md).

### [Wellenkette · alle Formen gemeinsam](entities/?view=chain#scarlet)

**Welle** öffnet alle 68 Signaturen als räumliche, verbundene Kette.
**Nacheinander** lässt sie in Reihenfolge erscheinen. **Gemeinsamer Licht-Snapshot**
bindet alle Formen an denselben Modellzeitpunkt, hält Position und Drehstand fest
und umgibt sie frontal mit einem gemeinsamen 160-ms-Lichtimpuls. **Weiterfließen**
setzt die Bewegung an diesem Zeitpunkt fort. Eine frühe Aufnahme materialisiert
alle Einträge am gemeinsamen Zeitpunkt. Änderungen an Signaturen während der
Aufnahme werden beim Weiterfließen übernommen.

Die **Frame-Spur** zeichnet unmittelbar nach jeder `renderer.render`-Rückkehr
im Wellenmodus die Modellposen aller Entitäten, Kamera, Modellzeit, Snapshot-ID
und monotone Übergabezeit auf. Die letzten 240 Einträge bleiben lokal im Speicher;
verdrängte Einträge werden gezählt. Der Export enthält den letzten gemeinsamen
Snapshot mit Signaturen. Zwischenräume bleiben `UNOBSERVED`; GPU-Präsentation,
Monitor-Scanout und unbegrenzt viele Zwischenzustände sind eigene Beobachtungsfragen.
Die 160 ms sind Modelldauer, keine zugesagte Bildschirm-Latenz. Klang ist freiwillig
und lokal erzeugt. Reduzierte Bewegung ersetzt den Impuls durch den festen Snapshot.

### [ASHBOUND · eigene Spielwelt](forschung/ashbound/)

Browser-Spielprototyp und native Entwicklungsarbeit.

[Windows-Vorschau v0.4.2 herunterladen](https://github.com/Juri-Halveth/halveth-scarlet/releases/tag/ashbound-native-v0.4.2-portal-preview)
— Vorabversion als Windows-x64-ZIP, mit Versionshinweisen und Dateien auf der
Release-Seite. Die native Spielwelt ist eine separate Anwendung neben dem Browser-Prototyp.

Die Windows-ZIP enthält die Portal-Vorschau vom Oktober. [Weltfundament](https://github.com/Juri-Halveth/halveth-scarlet/pull/67), [Boden und Wiese](https://github.com/Juri-Halveth/halveth-scarlet/pull/68) und [Spiegelbegegnung](https://github.com/Juri-Halveth/halveth-scarlet/pull/73) sind gesonderte Entwicklungsstände.

### [Portal Chess · Schachvariation](forschung/portal-chess/)

Ein regelgebundenes Spielmodell mit überprüfbarer Zugspur.

### [Singularity Cannon · Attraktor-Spiel](forschung/singularity-cannon/)

Eigenständige interaktive Simulation, kein physikalisches Schwarzes-Loch-Modell.

### [Erde · NASA-Bilddaten erkunden](forschung/scarlet-wissenschaftszoom/)

Stufenloser Bildzoom mit benannten Quellen und historischen Texturen.

### [Messfenster · Beobachter vergleichen](forschung/grenzbeobachter/)

Synthetisches Modell für Beobachtungszeit, Sampling und Messbudget.

### [Weltkeimwerk · Formen und Zustände](forschung/weltkeimwerk/)

Interaktive Grafik und lokale Zustandsmodelle.

### [Schwarmmodell · lokale Regeln](forschung/red-room-swarm/)

Synthetische Simulation; keine historische Geheimorganisation.

### [Koordinaten · Symmetrien untersuchen](forschung/pi-treffpunkte/)

Mathematische Darstellung und begrenzte Quellenzuordnung.

### [Bitcoin · Transaktionsfluss erklären](forschung/transaktionsfluss/)

Visuelle technische Erklärung, keine Renditezusage.

### [JURI-THESIS · Entwicklungszeit für Menschen](forschung/juri-thesis/)

Archivierter Vorschlag für einen 30-Personen-Pilot in Brühl mit Konzept,
Beispielen und dem [abgeschlossenen Projektstand](forschung/juri-thesis/versand.html).
Stadt und NRW-Arbeitsministerium haben Unterstützung für diesen Anlauf abgelehnt.


## Prüfen und bauen

```sh
node tools/build_site.mjs
node --test tests/*.test.cjs tests/*.test.mjs
python -m unittest discover -s tests -p 'test_*.py'
```

Der Build kontrolliert lokale Links, gebundene Weltassets und seine Quellfassung.
Die Tests prüfen die jeweiligen lokalen Verträge. Native C++-Arbeit unter
`native/` hat ihren eigenen Build- und Messumfang. Ein Browsermodell und eine
native Spielwelt sind verschiedene Anwendungen.

Die Figurenansichten sind Gestaltungs- und Spielmaterial. Sie sind kein Nachweis
selbstständig handelnder externer Entitäten. Frühere persönliche und politische
Kontextseiten wurden privat gesichert. Die JURI-THESIS ist als gezielte
öffentliche Ausnahme wieder erreichbar. Der Redaktionscommit schrieb keine
Git-Historie um.

Projektleitung: **Juri / HALVETH**. Entwicklung mit KI-Unterstützung. [Namenszuordnung](IDENTITY.md).
[Lizenzen und Herkunft](LICENSES.md) · Kontakt: **info@halveth.de**.

[Portal Chess direkt öffnen](https://juri-halveth.github.io/halveth-scarlet/forschung/portal-chess/)
