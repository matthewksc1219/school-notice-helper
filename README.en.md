# Notice Calendar Hub v2.0.1

Formerly School Notice Helper （通告小管家）. Repository name stays `school-notice-helper`.

Ad-free and free for everyone to use.
## English

### How to use
1. Open `index.html` in any browser (phone, tablet or computer — no internet, no installation).
2. Pick a child (add several, each colour-tagged), paste the school notice text, and tap "Organise this notice".
3. Check the automatically organised details (activity, date/time, items, fee, reply deadline, contact, location, notes). Every field is editable; fields marked "Please check" should be compared with the original.
4. Confirm to get a reminder checklist: tick reply returned / fee paid / items packed, add to calendar (ICS), copy a summary for family, print large-print, or listen in Cantonese.
5. Parent calendar panel: month view of activity days, reply deadlines and other key dates; next-7-days + overdue overview; this month's fees; export everything as one ICS file.

### Photos / PDFs
Photos are never uploaded: tap the big "Take photo" button in Step 1 to open the camera directly (or "Pick photo / PDF"); after capture, on-device OCR runs automatically (engine downloads on first use, with confirmation and progress) and flows straight into the checking step — no second tap. Photos are downscaled first; undecodable HEIC gets a clear Live Text / convert-to-JPEG prompt. Step-by-step OCR, built-in TextDetector, PDF text extraction and paste-text all remain available. Recognition is never 100% accurate — checking is the main flow.

### Features
- Parent calendar: month view (ACT/DUE/KEY markers + child colours), next 7 days + overdue, monthly fees, synced status ticks, export-all ICS
- Multiple dates per notice auto-extracted with context (deletable when checking); gentle duplicate warning; copyable family summary
- Simple mode: large text, large buttons, three steps + calendar. Advanced mode: batch parsing, templates, CSV / JSON export, history search
- Multiple child profiles (colour-tagged, stored on-device)
- Traditional Chinese / Simplified Chinese / English, instant switching, remembered choice
- Accessibility: three font sizes, high contrast, reduced motion, keyboard support, aria labels, visible focus
- Privacy: on-device only, no collection, no sign-in, one-tap clear-all. Never paste sensitive student information (e.g. ID numbers, detailed medical details).

### Tests
```
node tests/run-tests.js
```
Verifies the parser (10 sample notices), multi-date extraction, calendar events, overdue/next-7-days, fee totals, export-all ICS, status compatibility, duplicate detection, CSV and trilingual dictionary completeness.

*Note: on-device photo/PDF OCR and the optional AI key (up to 5) are documented in README.md and docs/私隱說明.md; the trilingual in-app guidance is complete.*

## License

MIT License — open source, free for anyone to use. See [LICENSE](LICENSE).
