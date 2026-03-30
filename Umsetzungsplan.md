# Umsetzungsplan – Manufacturing Failure Analysis App

## Technologie-Stack
| Komponente | Technologie | Begründung |
|---|---|---|
| Framework | **Streamlit** | Schnellste Lösung für interaktive Data-Apps in Python |
| Visualisierung | **Plotly** | Interaktive, hochwertige Charts mit Hover, Zoom, Filter |
| Datenverarbeitung | **Pandas** | Standard für CSV-Handling und Datenanalyse |
| Statistik | **NumPy / SciPy** | Korrelationen, statistische Kennzahlen |

---

## Umsetzungsschritte

### Phase 1: Projektsetup
- [ ] Python-Umgebung einrichten
- [ ] `requirements.txt` erstellen (streamlit, plotly, pandas, numpy, scipy)
- [ ] CSV-Ladelogik mit korrektem Parsing (Semikolon-Trenner, Dezimalkomma)

### Phase 2: Dashboard – Übersicht (Seite 1)
- [ ] KPI-Karten: Datenpunkte, Ausfallrate, Anzahl Ausfälle, häufigster Fehler
- [ ] Tortendiagramm: Verteilung der Fehlertypen
- [ ] Balkendiagramm: Ausfallrate pro Produkttyp (L/M/H)

### Phase 3: Betriebsbedingungen-Analyse (Seite 2 – Kernstück)
- [ ] Für jede Variable (Temperatur, Drehzahl, Torque, Tool Wear):
      Überlagerte Histogramme (Ausfall vs. kein Ausfall)
- [ ] Kritische Zonen automatisch erkennen und rot hinterlegen
- [ ] Scatter-Plot: Torque vs. Rotational Speed (eingefärbt nach Target)

### Phase 4: Korrelation & Statistik (Seite 3)
- [ ] Korrelations-Heatmap aller numerischen Variablen
- [ ] Box-Plots pro Fehlertyp für jede Betriebsvariable
- [ ] Statistische Zusammenfassung (Median, Mean) je Gruppe

### Phase 5: Interaktivität & Filter
- [ ] Sidebar-Filter: Produkttyp, Fehlertyp, Wertebereiche (Slider)
- [ ] Cross-Filtering: Alle Charts reagieren auf Filteränderungen

### Phase 6: Ergebniszusammenfassung
- [ ] Automatische Risiko-Erkennung: Welche Bedingungen korrelieren mit Ausfällen?
- [ ] Textuelle Zusammenfassung mit konkreten Schwellenwerten
- [ ] Visuell hervorgehobene Warnungen

### Phase 7: Finalisierung
- [ ] README.md mit Startanleitung
- [ ] Code aufräumen und kommentieren
- [ ] Finaler Test

---

## Erwartete App-Struktur

```
Manufacturing Use Case/
├── app.py                          ← Streamlit-Hauptanwendung
├── requirements.txt                ← Abhängigkeiten
├── Manufacturing Use Case.csv      ← Datendatei
├── Anforderungen.md                ← Anforderungsdokument
├── Umsetzungsplan.md               ← Dieses Dokument
├── Description.txt                 ← Originale Aufgabenbeschreibung
└── README.md                       ← Startanleitung
```

---

## So wird die App gestartet
```bash
pip install -r requirements.txt
streamlit run app.py
```

---

## Nächster Schritt
→ **Soll ich jetzt mit Phase 1 (Setup + CSV-Laden) und Phase 2 (Dashboard) starten?**
