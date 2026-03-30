# Anleitung – So liest du die Ergebnisse der App

Diese Anleitung erklärt Seite für Seite, was du siehst, wie du es interpretierst und worauf du achten musst.

---

## Allgemein: Die Sidebar (links)

Die Sidebar ist auf **jeder Seite** sichtbar und enthält Filter:

| Filter | Was er tut |
|---|---|
| **Product Type** (L / M / H) | Checkboxen zum Ein-/Ausblenden von Produktqualitäten. L = Low, M = Medium, H = High. Entferne ein Häkchen → diese Produkte werden aus allen Diagrammen ausgeblendet. |
| **Variable-Bereiche** (Min / Max) | Für jede Betriebsvariable (Temperatur, Drehzahl etc.) kannst du den Wertebereich einschränken. Nur Datenpunkte innerhalb dieser Grenzen werden angezeigt. |
| **Reset All Filters** | Setzt alle Filter auf die Originalwerte zurück. |

> **Wichtig:** Alle Filter wirken auf **alle Tabs gleichzeitig**. Wenn du z. B. nur "H"-Produkte auswählst, zeigen alle Seiten nur High-Quality-Daten.

---

## Seite 1: Overview (📊)

### Was du siehst

**4 KPI-Karten oben:**

| Karte | Bedeutung | So liest du sie |
|---|---|---|
| **Total Records** | Wie viele Datenpunkte aktuell angezeigt werden (nach Filtern) | Zeigt z. B. „10.000 / 10.000" → alle Daten aktiv. Wenn weniger, sind Filter aktiv. |
| **Failure Rate** | Prozentualer Anteil der Ausfälle an den angezeigten Daten | Je höher, desto problematischer die ausgewählte Gruppe. ~3,4% ist der Gesamtdurchschnitt. |
| **Total Failures** | Absolute Anzahl der Maschinenausfälle | In Kombination mit der Rate: Wenige Ausfälle bei kleiner Datenmenge können trotzdem eine hohe Rate bedeuten. |
| **Most Common Failure** | Der häufigste Fehlertyp in der aktuellen Auswahl | Zeigt den Namen + Anzahl. Standard: „Heat Dissipation" (Wärmeableitung). |

**Donut-Diagramm – Failure Type Distribution:**
- Zeigt die **prozentuale Verteilung** der verschiedenen Fehlertypen
- Hover über ein Segment → zeigt den genauen Wert
- **So liest du es:** Das größte Segment = der häufigste Ausfallgrund. Wenn ein Segment dominant ist (>30%), ist das der wichtigste Ansatzpunkt

**Balkendiagramm – Failure Rate by Product Quality:**
- Zeigt die **Ausfallrate in Prozent** getrennt nach Produkttyp (L, M, H)
- Die Zahl über jedem Balken ist die Ausfallrate
- In Klammern steht die Datenmenge (n=...)
- **So liest du es:** Wenn z. B. "L" eine deutlich höhere Rate hat als "H", dann sind günstigere Produkte anfälliger. Vergleiche die Balkenhöhen direkt miteinander.

**Balkendiagramm – Failure Count by Type:**
- Absolute Anzahl der Ausfälle pro Fehlertyp
- **So liest du es:** Ergänzt das Donut-Diagramm mit konkreten Zahlen. Höherer Balken = häufigerer Fehler.

---

## Seite 2: Operating Conditions (⚙️) — Das Kernstück

### Was du siehst

**5 Histogramme** – eines für jede Betriebsvariable:
- Air Temperature (K)
- Process Temperature (K)
- Rotational Speed (rpm)
- Torque (Nm)
- Tool Wear (min)

### Wie du die Histogramme liest

Jedes Histogramm zeigt **zwei überlagerte Verteilungen**:

| Farbe | Bedeutung |
|---|---|
| 🟢 **Grün** | Verteilung der Werte bei **normalem Betrieb** (kein Ausfall) |
| 🔴 **Rot** | Verteilung der Werte bei **Ausfällen** |

**Interpretation Schritt für Schritt:**

1. **Schaue, wo sich die rote Verteilung von der grünen unterscheidet**
   - Wenn die roten Balken an einer bestimmten Stelle gehäuft auftreten, aber die grünen Balken dort niedrig sind → **das ist eine Risiko-Zone**
   - Wenn rot und grün überall gleich verteilt sind → die Variable hat kaum Einfluss auf Ausfälle

2. **Rot hinterlegte Zonen** (leicht rötlicher Hintergrund im Diagramm)
   - Diese werden **automatisch berechnet**: Dort ist die Ausfallrate mindestens **2× so hoch** wie der Durchschnitt
   - Ein Badge oben rechts zeigt an, wie viele kritische Zonen gefunden wurden
   - **Das sind die konkreten Wertebereiche, die man vermeiden sollte**

3. **Beispiel-Interpretation Torque:**
   - Wenn die rote Verteilung bei hohen Torque-Werten (>60 Nm) stark ansteigt, aber grün dort fast null ist → Hoher Torque = Gefahr
   - Die rot hinterlegte Zone zeigt genau: „Zwischen 60–75 Nm steigt die Ausfallrate auf 15%"

### Scatter-Plot: Torque vs. Rotational Speed

- Jeder **Punkt** ist ein Produktionsvorgang
- 🟢 Grüne Punkte = kein Ausfall, 🔴 Rote Punkte = Ausfall
- Rote Punkte sind **größer**, damit sie sichtbar bleiben
- **So liest du es:** Suche nach **Clustern roter Punkte**. Wenn rote Punkte sich in einer Ecke sammeln (z. B. niedrige Drehzahl + hoher Torque), zeigt das eine gefährliche Kombination

---

## Seite 3: Correlation (🔗)

### Korrelations-Heatmap

Eine Matrix, die für **jedes Variablenpaar** den Pearson-Korrelationskoeffizienten zeigt.

| Wert | Bedeutung | Farbe |
|---|---|---|
| **+1.0** | Perfekte positive Korrelation (wenn A steigt, steigt B immer) | 🔴 Rot |
| **0.0** | Kein linearer Zusammenhang | ⬛ Dunkel |
| **−1.0** | Perfekte negative Korrelation (wenn A steigt, sinkt B immer) | 🔵 Blau |

**Wie du sie liest:**

1. **Schaue auf die letzte Zeile/Spalte „Machine Failure"** — das ist die wichtigste
   - Werte nahe **+0.1 oder höher** = die Variable erhöht das Ausfallrisiko
   - Werte nahe **−0.1 oder niedriger** = die Variable senkt das Ausfallrisiko
   - Werte nahe **0** = kein Zusammenhang

2. **Zwischen den Betriebsvariablen selbst:**
   - Starke Korrelation zwischen zwei Variablen (z. B. Air Temp ↔ Process Temp) bedeutet: Die bewegen sich zusammen
   - Negative Korrelation (z. B. Rotational Speed ↔ Torque) bedeutet: Wenn eines steigt, sinkt das andere

3. **Die Zahl in jeder Zelle** ist der exakte Korrelationswert (auf 3 Dezimalen)

> **Achtung:** Korrelation ≠ Kausalität. Ein Wert von 0.15 ist statistisch relevant bei 10.000 Datenpunkten, aber kein starker Effekt.

### Scatter-Plots

- Zeigen ausgewählte Variablenpaare als Punktwolke
- Gleiche Farblogik: 🟢 Normal, 🔴 Ausfall
- **So liest du sie:** Suche nach Bereichen, in denen sich rote Punkte konzentrieren. Diese Bereiche stellen ungünstige Kombinationen dar.

---

## Seite 4: Failure Types (⚠️)

### Box-Plots pro Variable

Für jede der 5 Betriebsvariablen gibt es ein Diagramm mit **einem Box-Plot pro Fehlertyp**.

**So liest du einen Box-Plot:**
```
         ┬  ── Maximum (oberer Whisker)
         │
    ┌────┤
    │    │  ── Oberes Quartil (75% der Werte liegen darunter)
    │  ──┤  ── Median (50% der Werte liegen darüber/darunter)  ← WICHTIGSTER WERT
    │    │  ── Unteres Quartil (25% der Werte liegen darunter)
    └────┤
         │
         ┴  ── Minimum (unterer Whisker)
    
    ●       ── Ausreißer (einzelne Punkte außerhalb der Whisker)
```

**Interpretation:**

1. **Vergleiche die Mediane** (mittlere Linie in jeder Box) zwischen den Fehlertypen
   - Wenn „Heat Dissipation" bei Torque einen deutlich höheren Median hat als andere → Hoher Torque begünstigt diesen Fehler

2. **Vergleiche die Box-Breiten** (= Streuung)
   - Schmale Box = Fehler tritt in einem engen Wertebereich auf → sehr spezifische Bedingung
   - Breite Box = Fehler tritt über einen weiten Bereich auf → weniger spezifisch

3. **Farbkodierung** der Fehlertypen:
   - 🔴 Heat Dissipation Failure (Wärmeableitung)
   - 🟡 Power Failure (Stromausfall)
   - 🟣 Overstrain Failure (Überlastung)
   - 🔵 Tool Wear Failure (Werkzeugverschleiß)
   - 🩷 Random Failures (Zufällig)

### Torque-Vergleichsdiagramm (unten)

- Zeigt **alle Fehlertypen plus Normal-Betrieb** nebeneinander, nur für Torque
- 🟢 „No Failure" Box ist die Referenz
- **So liest du es:** Wenn eine Fehlertyp-Box deutlich höher oder tiefer liegt als die grüne → dieser Torque-Bereich ist typisch für diesen Fehler

---

## Seite 5: Risk Summary (📋)

### Executive Summary (obere Box)

- Fasst in **Textform** zusammen: 
  - Wie viele Datenpunkte und Ausfälle
  - Welche Variablen als Risikofaktoren identifiziert wurden
  - Aufzählung mit kurzer Erklärung pro Variable
- **So liest du es:** Das ist die **Hauptantwort auf die Aufgabe**. Hier steht schwarz auf weiß, welche Betriebsbedingungen ungünstig sind.

### Failure Type Breakdown

- Horizontale Fortschrittsbalken für jeden Fehlertyp
- Zeigt Anzahl und Prozentanteil
- **So liest du es:** Auf einen Blick sehen, welcher Fehlertyp dominiert

### Variable Risk Assessment (Karten)

Für jede Betriebsvariable gibt es eine **Risiko-Karte**:

| Element | Bedeutung |
|---|---|
| **⚠ Risk Factor** (rot) | Variable hat signifikanten Einfluss auf Ausfälle |
| **✓ Low Risk** (grün) | Variable hat keinen auffälligen Einfluss |
| **Mean (Normal)** 🟢 | Durchschnittswert bei normalem Betrieb |
| **Mean (Failure)** 🔴 | Durchschnittswert bei Ausfällen |
| **Median (Normal/Failure)** | Robusterer Mittelwert (weniger anfällig für Ausreißer) |
| **X% higher/lower** | Um wie viel Prozent der Ausfallwert vom Normalwert abweicht |
| **Critical Zones** | Konkrete Wertebereiche mit extrem hoher Ausfallrate |

**So liest du die Karten:**

1. **Rot hinterlegtet Karte** = diese Variable ist ein Risikofaktor
2. Schaue auf **Mean (Failure) vs. Mean (Normal)**:
   - Failure-Wert deutlich höher → Hohe Werte sind gefährlich
   - Failure-Wert deutlich niedriger → Niedrige Werte sind gefährlich
3. **Critical Zones** zeigen die exakten Wertebereiche:
   - z. B. „60.3 – 75.1 Nm (15.2% failure rate)" → In diesem Bereich fallen 15,2% der Maschinen aus

### Recommendations (unten)

- Konkrete **Handlungsempfehlungen** basierend auf den Daten
- Für jede Risiko-Variable: Welchen Bereich vermeiden, was überwachen
- Plus allgemeine Empfehlungen zu Kühlung und Wartung
- **So liest du es:** Das sind die **konkreten To-Dos**, die aus der Analyse folgen

---

## Tipps zur Nutzung

1. **Starte auf "Overview"** um einen Gesamtüberblick zu bekommen
2. **Gehe zu "Operating Conditions"** um die Histogramme zu studieren — die roten Zonen sind die Antwort auf die Kernfrage
3. **Nutze die Filter**, um Subgruppen zu analysieren:
   - Wähle nur "L"-Produkte → Sind günstige Produkte anfälliger?
   - Schränke den Torque-Bereich ein → Wie ändert sich die Ausfallrate?
4. **Beende mit "Risk Summary"** für die zusammengefasste Antwort mit konkreten Schwellenwerten
5. **Hover über Diagramme** für exakte Werte — alle Charts sind interaktiv (Zoom, Pan, Hover)
