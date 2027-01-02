# Hinglish Voice Agent Scripts

Ready-to-use Hindi/Hinglish AI voice-agent call scripts for Indian small
businesses — with a small zero-dependency Node.js CLI to list, search, fill
and export them.

**Hinglish me:** Clinic, hotel, salon, real estate, pharmacy, pet care jaise 12 business ke liye
ready call scripts — greeting se lekar missed-call recovery aur appointment
booking tak. Har script Hinglish (Roman) aur Hindi (Devanagari) dono me hai.
Apne business ka naam daalo, script taiyaar.

## Why

Most voice-AI examples are written for English-speaking callers. Indian
customers usually speak Hinglish — a mix of Hindi and English — and small
businesses lose bookings when a call is missed at night or during rush hour.
This project gives builders and business owners a practical, copy-ready
starting set of scripts in the language customers actually use.

## What's inside

12 industries × 7 script types = 84 scripts, each in Hinglish + Hindi:

- **Industries:** clinic, hotel, salon, real-estate, coaching, restaurant,
  dental, gym, car-service, school, pharmacy, pet-care
- **Script types:** `greeting`, `missed-call-recovery`,
  `appointment-booking`, `price-enquiry`, `follow-up`, `feedback-request`,
  `closing`
- **Placeholders:** `{business_name}`, `{customer_name}`, `{preferred_time}`

Language notes baked into the scripts: Punjabi greeting is written
शत श्री अकाल जी, flat sizes are said "one BHK / two BHK", a specialist is an
"expert", and SMS is written एसएमएस in Devanagari.

## Install

Requires Node.js 18+. No dependencies.

```bash
git clone https://github.com/nszrk1-cmd/hinglish-voice-agent-scripts.git
cd hinglish-voice-agent-scripts
node bin/cli.js --help
```

Or install globally from the cloned folder:

```bash
npm install -g .
hinglish-scripts list
```

## Usage

```bash
# List industries and script types
node bin/cli.js list

# Show a script, with placeholders filled
node bin/cli.js show clinic appointment-booking \
  --business "Sharma Clinic" --customer "Rahul" --time "kal subah 11 baje"

# Hindi only
node bin/cli.js show hotel greeting --lang hindi

# Ask for honest feedback / a review after the service
node bin/cli.js show salon feedback-request --business "Glow Salon" --customer "Priya"

# Search across all scripts
node bin/cli.js search "miss ho gayi"

# Export everything (or one industry) as Markdown, JSON, CSV or WhatsApp text
node bin/cli.js export --format markdown --out scripts.md
node bin/cli.js export --format json --industry salon
# CSV: one row per script (industry_id, industry_label, script_type,
# hinglish, hindi) — opens in Excel / Google Sheets, imports into a CRM.
# Placeholders stay as-is so you can template them in the sheet.
node bin/cli.js export --format csv --out scripts.csv
# WhatsApp: paste-ready text with *bold* headings, one block per script.
# --business/--customer/--time fill the placeholders so it can be sent
# as-is; without them placeholders stay for manual editing.
# See examples/whatsapp-export.txt for sample output.
node bin/cli.js export --format whatsapp --industry salon \
  --business "Glow Salon" --customer "Priya" --time "kal shaam 5 baje"
```

Example output:

```text
Clinic — appointment-booking

[Hinglish]
Bilkul Rahul ji, main aapki appointment kar deti hoon. Aapko kaun sa din
aur samay theek rahega — subah ya shaam? kal subah 11 baje par slot
uplabdh hai. Confirm karne par main aapko SMS se pushti bhej dungi. ...

[Hindi]
बिल्कुल Rahul जी, मैं आपकी अपॉइंटमेंट कर देती हूँ। ...
```

## Use the data directly

`data/scripts.json` is plain JSON — load it in any language, feed it to your
voice-agent platform, or use it as prompts for an LLM.

## Tests

```bash
npm test
```

## Project status

This is a new project (December 2026), maintained by Neha Singh, founder of
VaaniStudio. It is a script dataset and CLI — it does not place calls by
itself. Contributions of new industries and better phrasing are welcome; see
[CONTRIBUTING.md](CONTRIBUTING.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) — latest is v1.5.0 (pet-care industry).

## License

MIT — see [LICENSE](LICENSE). Use it in commercial products freely.
