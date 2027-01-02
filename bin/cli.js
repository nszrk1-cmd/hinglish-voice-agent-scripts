#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'scripts.json');

function loadData() {
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}

function fill(text, vars) {
  return text.replace(/\{(\w+)\}/g, (m, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : m);
}

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) flags[a.slice(2, eq)] = a.slice(eq + 1);
      else if (i + 1 < args.length && !args[i + 1].startsWith('--')) flags[a.slice(2)] = args[++i];
      else flags[a.slice(2)] = true;
    } else positional.push(a);
  }
  return { flags, positional };
}

// RFC 4180-style CSV cell: quote when needed, double internal quotes.
function csvCell(value) {
  const s = String(value);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function varsFromFlags(flags) {
  const vars = {};
  if (flags.business) vars.business_name = flags.business;
  if (flags.customer) vars.customer_name = flags.customer;
  if (flags.time) vars.preferred_time = flags.time;
  return vars;
}

const HELP = `Hinglish Voice Agent Scripts — ready Hindi/Hinglish call scripts for Indian small businesses

Usage:
  hinglish-scripts list
  hinglish-scripts show <industry> <script-type> [--lang hinglish|hindi|both]
                     [--business "Name"] [--customer "Name"] [--time "kal subah 11 baje"]
  hinglish-scripts search <keyword>
  hinglish-scripts export [--format markdown|json|csv|whatsapp] [--industry <id>] [--out <file>]
                     [--business "Name"] [--customer "Name"] [--time "..."]  (whatsapp format fills these)
  hinglish-scripts --help

Industries: clinic, hotel, salon, real-estate, coaching, restaurant,
            dental, gym, car-service, school, pharmacy, pet-care
Script types: greeting, missed-call-recovery, appointment-booking,
              price-enquiry, follow-up, feedback-request, closing

Examples:
  hinglish-scripts list
  hinglish-scripts show clinic appointment-booking --business "Sharma Clinic" --customer "Rahul" --time "kal subah 11 baje"
  hinglish-scripts show hotel greeting --lang hindi
  hinglish-scripts search "miss ho gayi"
  hinglish-scripts export --format markdown --industry salon --out salon-scripts.md
  hinglish-scripts export --format csv --out scripts.csv   # spreadsheet / CRM import
  hinglish-scripts export --format whatsapp --industry salon --business "Glow Salon" --customer "Priya"
                     # paste-ready WhatsApp text (*bold* headings, placeholders filled)
  hinglish-scripts show salon feedback-request --business "Glow Salon" --customer "Priya"
`;

function findIndustry(data, id) {
  return data.industries.find((i) => i.id === id);
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const data = loadData();

  if (!cmd || cmd === '--help' || cmd === '-h' || cmd === 'help') {
    console.log(HELP);
    return 0;
  }

  if (cmd === 'list') {
    console.log('Industries:');
    for (const ind of data.industries) {
      console.log(`  ${ind.id.padEnd(14)} ${ind.label} (${ind.label_hindi}) — ${Object.keys(ind.scripts).length} scripts`);
    }
    console.log('\nScript types: ' + data.script_types.join(', '));
    return 0;
  }

  if (cmd === 'show') {
    const { flags, positional } = parseFlags(rest);
    const [industryId, type] = positional;
    const ind = findIndustry(data, industryId);
    if (!ind) {
      console.error(`Unknown industry "${industryId}". Run: hinglish-scripts list`);
      return 1;
    }
    const script = ind.scripts[type];
    if (!script) {
      console.error(`Unknown script type "${type}". Types: ${data.script_types.join(', ')}`);
      return 1;
    }
    const vars = varsFromFlags(flags);
    const lang = flags.lang || 'both';
    console.log(`${ind.label} — ${type}`);
    if (lang === 'hinglish' || lang === 'both') console.log(`\n[Hinglish]\n${fill(script.hinglish, vars)}`);
    if (lang === 'hindi' || lang === 'both') console.log(`\n[Hindi]\n${fill(script.hindi, vars)}`);
    return 0;
  }

  if (cmd === 'search') {
    const keyword = rest.join(' ').toLowerCase();
    if (!keyword) { console.error('Usage: hinglish-scripts search <keyword>'); return 1; }
    let hits = 0;
    for (const ind of data.industries) {
      for (const [type, script] of Object.entries(ind.scripts)) {
        if (script.hinglish.toLowerCase().includes(keyword) || script.hindi.toLowerCase().includes(keyword)) {
          console.log(`${ind.id} / ${type}: ${script.hinglish}`);
          hits++;
        }
      }
    }
    console.log(`\n${hits} matching script(s).`);
    return 0;
  }

  if (cmd === 'export') {
    const { flags } = parseFlags(rest);
    const format = flags.format || 'markdown';
    const industries = flags.industry
      ? data.industries.filter((i) => i.id === flags.industry)
      : data.industries;
    if (industries.length === 0) {
      console.error(`Unknown industry "${flags.industry}". Run: hinglish-scripts list`);
      return 1;
    }
    let output;
    if (format === 'json') {
      output = JSON.stringify({ ...data, industries }, null, 2);
    } else if (format === 'markdown') {
      const lines = [`# ${data.name}`, '', data.description, ''];
      for (const ind of industries) {
        lines.push(`## ${ind.label} (${ind.label_hindi})`, '');
        for (const [type, script] of Object.entries(ind.scripts)) {
          lines.push(`### ${type}`, '', `**Hinglish:** ${script.hinglish}`, '', `**Hindi:** ${script.hindi}`, '');
        }
      }
      output = lines.join('\n');
    } else if (format === 'csv') {
      // One row per script; placeholders stay as-is for templating in a
      // spreadsheet or CRM. Opens cleanly in Excel / Google Sheets.
      const rows = [['industry_id', 'industry_label', 'script_type', 'hinglish', 'hindi']];
      for (const ind of industries) {
        for (const [type, script] of Object.entries(ind.scripts)) {
          rows.push([ind.id, ind.label, type, script.hinglish, script.hindi]);
        }
      }
      output = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    } else if (format === 'whatsapp') {
      // Paste-ready WhatsApp text: *bold* headings (WhatsApp markup),
      // one block per script. --business/--customer/--time fill the
      // placeholders so the text can be sent as-is; without them the
      // placeholders stay for manual editing.
      const vars = varsFromFlags(flags);
      const blocks = [];
      for (const ind of industries) {
        for (const [type, script] of Object.entries(ind.scripts)) {
          blocks.push(
            `*${ind.label} — ${type}*\n` +
            `Hinglish: ${fill(script.hinglish, vars)}\n` +
            `Hindi: ${fill(script.hindi, vars)}`
          );
        }
      }
      output = blocks.join('\n\n');
    } else {
      console.error(`Unknown format "${format}". Use markdown, json, csv or whatsapp.`);
      return 1;
    }
    if (flags.out) {
      fs.writeFileSync(flags.out, output + '\n', 'utf8');
      console.log(`Exported ${industries.length} industr${industries.length === 1 ? 'y' : 'ies'} to ${flags.out}`);
    } else {
      console.log(output);
    }
    return 0;
  }

  console.error(`Unknown command "${cmd}".\n\n${HELP}`);
  return 1;
}

if (require.main === module) {
  process.exit(main(process.argv.slice(2)));
}

module.exports = { loadData, fill, csvCell, main };
