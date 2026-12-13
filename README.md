# NyayaDesk

SITE PREVIEW ->  https://ayush211.github.io/NyayaDesk/


Plain-language guided drafting tool for Indian RTI applications, consumer complaints, banking disputes, and government service grievances.

## Files
- `index.html` — Semantic HTML layout, stepper, modals, and CDN dependencies (Tailwind CSS, Lucide icons, jsPDF).
- `styles.css` — Custom typography (`Inter` and `Source Serif 4`) and `@media print` rules for clean A4 letter printing.
- `data.js` — Situation definitions (`SITUATIONS`), official portal URLs, fees, statutory deadlines, and draft letter builders.
- `app.js` — Wizard state, dynamic form rendering, PDF export, clipboard/print handlers, and `localStorage`-backed Follow-Up Tracker.

## Run Locally
Open `index.html` directly in any modern web browser, or serve the folder with any static server:

```bash
python3 -m http.server 8080
```
