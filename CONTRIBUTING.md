# Contributing

Thanks for helping Indian small businesses answer every call.

## Good contributions

- A new industry (for example: pharmacy, bakery, tuition, travel agency)
  with all 6 script types in Hinglish + Hindi.
- Better, more natural phrasing for an existing script.
- A new script type that many businesses need (for example: payment reminder).

## Script rules

- Write original scripts. Do not copy text from any company or product.
- Keep turns short: one question at a time, two clear choices where possible.
- Use placeholders `{business_name}`, `{customer_name}`, `{preferred_time}`
  instead of real names.
- Punjabi greeting: शत श्री अकाल जी. Flat sizes: "one BHK / two BHK".
  Specialist: "expert". In Devanagari, SMS is एसएमएस.
- Never invent prices, offers or guarantees inside a script — price scripts
  should ask the customer's need first.

## How to add an industry

1. Add an entry to `data/scripts.json` with `id`, `label`, `label_hindi`
   and a `scripts` object containing all 6 script types, each with
   `hinglish` and `hindi` text.
2. Run `npm test` — data validity tests must pass.
3. Open a pull request describing the industry and who it helps.

## Code style

Zero dependencies, plain Node.js (>=18). Keep the CLI simple.
