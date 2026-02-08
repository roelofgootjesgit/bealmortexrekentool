# BEAL MORTEX Rekentool

**Rekentool voor BEAL MORTEX** – Bereken materiaalverbruik voor decoratieve en technische mortelprojecten. Standalone webapp, geschikt voor portfolio of eigen gebruik.

## Wat doet de tool?

De rekentool berekent op basis van oppervlakte (m²) en gekozen systeem het benodigde materiaal:

- **RESIDUR** (primer, g/m²)
- **Mortex poeder** per type (MC 2N, MC 2-F1 t/m F4) in kg
- **Bealcryl 2** in liter
- **Pigment** in gram
- **Additieven** RBE3 / FBE3 in ml

Er wordt automatisch het aantal **verpakkingen** berekend (afgerond naar boven) voor eenvoudig bestellen.

### Ondersteunde systemen

- **Decoratief** (2 lagen): onderlaag MC 2N + afwerklaag (F-serie)
- **Decoratief / Technisch** (3 lagen): technische laag + decoratief + afwerklaag
- **Decoratief / Technisch / Waterdicht** (3 lagen)

Optioneel: extra laag toevoegen met eigen morteltype.

## Technisch

- **HTML, CSS, JavaScript** – geen build step, geen framework
- Responsive layout, werkt op mobiel en desktop
- Geen backend: alles draait in de browser
- Nederlandse taal en getalnotatie (nl-NL)

## Lokaal gebruiken

1. Clone of download deze repo.
2. Open `index.html` in een browser (dubbelklik of via een lokale server).

Voor een lokale server (optioneel):

```bash
# Met Python 3
python -m http.server 8000

# Of met Node (npx)
npx serve .
```

Ga daarna naar `http://localhost:8000` (of de poort die je gebruikt).

## Bestanden

| Bestand        | Beschrijving                          |
|----------------|---------------------------------------|
| `index.html`   | Pagina, formulier en resultatentabel  |
| `script.js`    | Berekeningen, validatie, verpakkingen |
| `styles.css`   | Layout en thema                       |
| `assets/logo-beal.svg` | BEAL-logo (voor weergave)     |

## Portfolio

Dit project is bedoeld als **standalone portfolio-item**: een rekentool voor BEAL MORTEX materiaalverbruik, zonder afhankelijkheid van een grotere website. Je kunt deze map als aparte Git-repository pushen (bijv. naar GitHub) en in je portfolio vermelden als “BEAL MORTEX Rekentool”.

---

*BEAL MORTEX Rekentool – Portfolio project*
