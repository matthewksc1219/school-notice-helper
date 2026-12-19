# School Notice Helper v1.0.1

Ad-free and free for everyone to use.
## English

### How to use
1. Open `index.html` in any browser (phone, tablet or computer — no internet, no installation).
2. Pick a child (add several, each colour-tagged), paste the school notice text, and tap "Organise this notice".
3. Check the automatically organised details (activity, date/time, items, fee, reply deadline, contact, location, notes). Every field is editable; fields marked "Please check" should be compared with the original.
4. Confirm to get a reminder checklist: tick items off, add to calendar (ICS), print a large-print version, or listen in Cantonese.

### Photos / PDFs
For true offline use and privacy, photos are never uploaded for recognition. Use your phone camera's text recognition / copy-text feature, then paste the text in and check it. If your browser supports the built-in TextDetector, you can try it with one tap. For PDFs, open the file and copy the text. Recognition is never 100% accurate — manual checking is the main flow.

### Features
- Simple mode: large text, large buttons, three steps. Advanced mode: batch parsing, templates (trip / exam / event / fee), CSV / JSON export, history search
- Multiple child profiles (colour-tagged, stored on-device)
- Traditional Chinese / Simplified Chinese / English, instant switching, remembered choice
- Accessibility: three font sizes, high contrast, reduced motion, keyboard support, aria labels, visible focus
- Privacy: on-device only, no collection, no sign-in, one-tap clear-all. Never paste sensitive student information (e.g. ID numbers, detailed medical details).

### Tests
```
node tests/run-tests.js
```
Verifies the parser (10 sample notices), ICS, CSV, trilingual dictionary completeness, and true offline behaviour (no external requests).

*Note: on-device photo/PDF OCR and the optional AI key (up to 5) are documented in README.md and docs/私隱說明.md; the trilingual in-app guidance is complete.*

## License

MIT License — open source, free for anyone to use. See [LICENSE](LICENSE).
