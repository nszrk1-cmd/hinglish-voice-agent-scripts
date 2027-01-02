# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [1.5.0] - 2027-01-02

### Added

- Pet-care industry: 7 Hinglish + Hindi scripts (grooming, boarding,
  vaccination reminder) with vet-safe wording — no self-medication
  advice, see a vet expert instead — plus
  `examples/pet-care-vaccination-reminder.txt` and 1 new test
  (17 total, all passing).
- Total is now 12 industries x 7 script types = 84 scripts.

## [1.4.0] - 2026-12-31

### Added

- WhatsApp export: `export --format whatsapp` produces paste-ready text
  with `*bold*` headings, one block per script, in Hinglish + Hindi.
- `--business` / `--customer` / `--time` flags fill the placeholders in
  the WhatsApp export so it can be sent as-is; without them placeholders
  stay for manual editing.
- `examples/whatsapp-export.txt` sample output and 2 new tests
  (16 total, all passing).

## [1.3.0] - 2026-12-30

### Added

- New script type `feedback-request` for all 11 industries — honest
  feedback / review requests tailored per business (recovery-first for
  clinic and dental, one BHK / two BHK visit feedback for real estate,
  medicine-understanding check for pharmacy).
- `examples/feedback-request.txt`. Total is now 11 industries x 7 script
  types = 77 scripts.

## [1.2.0] - 2026-12-29

### Added

- CSV export: `export --format csv` writes one row per script
  (industry_id, industry_label, script_type, hinglish, hindi) with
  RFC 4180 quoting — opens in Excel / Google Sheets and imports into a
  CRM. Placeholders stay as-is for templating in the sheet.

## [1.1.0] - 2026-12-28

### Added

- Pharmacy industry: 6 Hinglish + Hindi scripts with refill-reminder
  and prescription-safe wording, plus
  `examples/pharmacy-refill-reminder.txt`.
- Total is now 11 industries / 66 scripts.

## [1.0.0] - 2026-12-27

### Added

- Initial release: 10 industries x 6 script types = 60 Hindi/Hinglish
  AI voice-agent call scripts (greeting, missed-call-recovery,
  appointment-booking, price-enquiry, follow-up, closing), each in
  Hinglish (Roman) and Hindi (Devanagari).
- Zero-dependency Node.js CLI to list, show (with placeholder filling),
  search and export the scripts as Markdown or JSON.
- Language rules baked in: Punjabi greeting शत श्री अकाल जी, flat sizes
  as "one BHK / two BHK", a specialist is an "expert", and SMS is
  एसएमएस in Devanagari.
