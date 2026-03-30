# Anforderungen – Manufacturing Failure Analysis App

## 1. Ziel der Applikation
Eine interaktive Datenanalyse- und Visualisierungsanwendung, die es ermöglicht, Maschinenausfälle in einer Produktionsumgebung zu untersuchen und die zugehörigen **ungünstigen Betriebsbedingungen** klar zu identifizieren und visuell hervorzuheben.

**Kernfrage:** *Bei welchen Betriebsbedingungen treten Maschinenausfälle gehäuft auf – und welche Bedingungen sollten vermieden werden?*

---

## 2. Datenbasis

| Spalte | Beschreibung | Wertebereich |
|---|---|---|
| UDI | Eindeutige ID | 1–10.000 |
| Product ID | Produkt-Kennung (Qualitätsstufe + Seriennummer) | z. B. M14860 |
| Type | Qualitätsstufe: **L**ow (60%), **M**edium (30%), **H**igh (10%) | L, M, H |
| Air temperature [K] | Lufttemperatur in Kelvin | ~295–304 K |
| Process temperature [K] | Prozesstemperatur in Kelvin | ~305–314 K |
| Rotational speed [rpm] | Drehzahl in Umdrehungen/Minute | ~1168–2886 rpm |
| Torque [Nm] | Drehmoment in Newtonmeter | ~3,8–76,6 Nm |
| Tool wear [min] | Werkzeugverschleiß in Minuten | 0–253 min |
| Target | Ausfall (1) oder kein Ausfall (0) | 0, 1 |
| Failure Type | Art des Ausfalls | siehe unten |

### Fehlertypen (339 von 10.000 = 3,39% Ausfallrate)
| Fehlertyp | Anzahl | Anteil an Ausfällen |
|---|---|---|
| Heat Dissipation Failure | 112 | 33,0% |
| Power Failure | 95 | 28,0% |
| Overstrain Failure | 78 | 23,0% |
| Tool Wear Failure | 45 | 13,3% |
| Random Failures | 18 | 5,3% |

**CSV-Format:** Semikolon-getrennt (`;`), Dezimalkomma (`,`)

---

## 3. Funktionale Anforderungen

### 3.1 Dashboard – Übersicht
- **KPI-Karten** oben: Gesamtanzahl Datenpunkte, Ausfallrate (%), Anzahl Ausfälle, häufigster Fehlertyp
- **Fehlertyp-Verteilung** als Balken-/Tortendiagramm
- **Ausfallrate pro Produkttyp** (L/M/H) als Balkendiagramm

### 3.2 Betriebsbedingungen-Analyse (Kernstück)
Für jede der 5 Betriebsvariablen eine vergleichende Visualisierung:

| Variable | Visualisierung |
|---|---|
| Air temperature [K] | Histogramm/Density-Plot: Ausfall vs. kein Ausfall überlagert |
| Process temperature [K] | Histogramm/Density-Plot: Ausfall vs. kein Ausfall überlagert |
| Rotational speed [rpm] | Histogramm/Density-Plot: Ausfall vs. kein Ausfall überlagert |
| Torque [Nm] | Histogramm/Density-Plot: Ausfall vs. kein Ausfall überlagert |
| Tool wear [min] | Histogramm/Density-Plot: Ausfall vs. kein Ausfall überlagert |

- **Farbkodierung:** Grün = kein Ausfall, Rot = Ausfall
- **Kritische Zonen** visuell hervorheben (z. B. rote Hintergrundbereiche für Hochrisiko-Wertebereiche)

### 3.3 Korrelationsanalyse
- **Heatmap** der Korrelationen zwischen allen numerischen Variablen und dem Target
- **Scatter-Plots** für die wichtigsten Variablenpaare (z. B. Torque vs. Rotational Speed), eingefärbt nach Ausfall

### 3.4 Fehlertyp-Detailanalyse
- Pro Fehlertyp: **Box-Plots** der Betriebsbedingungen um zu zeigen, bei welchen Werten jeder Fehlertyp auftritt
- Vergleich der Medianwerte zwischen Ausfall und Nicht-Ausfall

### 3.5 Interaktive Filter
- Filterbar nach: **Produkttyp** (L/M/H), **Fehlertyp**, **Wertebereich** jeder Variable
- Filter wirken sich auf alle Diagramme gleichzeitig aus (Cross-Filtering)

### 3.6 Ergebniszusammenfassung
- Automatisch generierte **Textbox mit den identifizierten Risikobedingungen**
- Klare Aussage: "Diese Betriebsbedingungen sind ungünstig: ..."
- Visuell hervorgehoben mit Warnsymbolen/Farben

---

## 4. Nicht-funktionale Anforderungen
- **Technologie:** Python (Streamlit + Plotly) – interaktiv, schnell umsetzbar
- **Responsiv:** Nutzbar im Browser, Desktop-tauglich
- **Performance:** Muss 10.000 Datenpunkte flüssig darstellen
- **Sprache der UI:** Englisch (da Daten auf Englisch)
- **Keine externe Datenbank** nötig – CSV wird direkt eingelesen

---

## 5. Lieferobjekte
1. `app.py` – Hauptanwendung (Streamlit)
2. `requirements.txt` – Python-Abhängigkeiten
3. `Manufacturing Use Case.csv` – Datendatei (bereits vorhanden)
4. `README.md` – Startanleitung
