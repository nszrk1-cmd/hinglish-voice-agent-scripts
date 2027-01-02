'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('child_process');
const path = require('path');
const { loadData, fill, csvCell } = require('../bin/cli.js');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');
const run = (...args) => execFileSync('node', [CLI, ...args], { encoding: 'utf8' });

test('data: at least 10 industries, each with all script types in both languages', () => {
  const data = loadData();
  assert.ok(data.industries.length >= 10, `expected >=10 industries, got ${data.industries.length}`);
  for (const ind of data.industries) {
    for (const type of data.script_types) {
      const s = ind.scripts[type];
      assert.ok(s, `${ind.id} missing ${type}`);
      assert.ok(s.hinglish.length > 40, `${ind.id}/${type} hinglish too short`);
      assert.ok(s.hindi.length > 40, `${ind.id}/${type} hindi too short`);
      assert.ok(/[\u0900-\u097F]/.test(s.hindi), `${ind.id}/${type} hindi must contain Devanagari`);
    }
  }
});

test('data: voice rules respected', () => {
  const data = loadData();
  const all = JSON.stringify(data.industries);
  assert.ok(!all.includes('सती श्री'), 'wrong Punjabi greeting');
  assert.ok(all.includes('one BHK'), 'real estate must say one BHK');
  assert.ok(all.includes('एसएमएस'), 'Devanagari SMS spelling');
  assert.ok(!/\bmahir\b/i.test(all), 'use expert, not mahir');
});

test('fill replaces placeholders and leaves unknown ones', () => {
  assert.strictEqual(
    fill('Namaste {customer_name} ji, {business_name} {unknown}', { customer_name: 'Rahul', business_name: 'Sharma Clinic' }),
    'Namaste Rahul ji, Sharma Clinic {unknown}'
  );
});

test('CLI --help works', () => {
  assert.ok(run('--help').includes('Usage:'));
});

test('CLI list shows industries', () => {
  const out = run('list');
  assert.ok(out.includes('clinic'));
  assert.ok(out.includes('real-estate'));
  assert.ok(out.includes('missed-call-recovery'));
});

test('CLI show fills placeholders', () => {
  const out = run('show', 'clinic', 'appointment-booking',
    '--business', 'Sharma Clinic', '--customer', 'Rahul', '--time', 'kal subah 11 baje');
  assert.ok(out.includes('Rahul ji'));
  assert.ok(out.includes('kal subah 11 baje'));
  assert.ok(!out.includes('{customer_name}'));
  assert.ok(out.includes('[Hindi]'));
});

test('CLI show --lang hindi hides hinglish', () => {
  const out = run('show', 'hotel', 'greeting', '--lang', 'hindi');
  assert.ok(out.includes('[Hindi]'));
  assert.ok(!out.includes('[Hinglish]'));
});

test('CLI search finds missed-call scripts', () => {
  const out = run('search', 'miss ho gayi');
  assert.ok(out.includes('missed-call-recovery'));
  const hits = Number(out.match(/(\d+) matching/)[1]);
  assert.ok(hits >= 11, `expected >=11 missed-call scripts, got ${hits}`);
});

test('CLI export markdown and json', () => {
  const md = run('export', '--format', 'markdown', '--industry', 'salon');
  assert.ok(md.includes('## Salon'));
  assert.ok(md.includes('### greeting'));
  const parsed = JSON.parse(run('export', '--format', 'json', '--industry', 'gym'));
  assert.strictEqual(parsed.industries.length, 1);
  assert.strictEqual(parsed.industries[0].id, 'gym');
});

test('CLI unknown industry exits non-zero with guidance', () => {
  assert.throws(
    () => execFileSync('node', [CLI, 'show', 'spaceship', 'greeting'], { encoding: 'utf8', stdio: 'pipe' }),
    /Unknown industry/
  );
});

test('CLI show pharmacy refill follow-up fills placeholders', () => {
  const out = run('show', 'pharmacy', 'follow-up',
    '--business', 'City Pharmacy', '--customer', 'Simran', '--time', 'kal shaam 7 baje');
  assert.ok(out.includes('Simran ji'));
  assert.ok(out.includes('kal shaam 7 baje'));
  assert.ok(out.includes('refill'));
});

test('csvCell quotes commas, quotes and newlines (RFC 4180)', () => {
  assert.strictEqual(csvCell('plain'), 'plain');
  assert.strictEqual(csvCell('a,b'), '"a,b"');
  assert.strictEqual(csvCell('say "hi"'), '"say ""hi"""');
  assert.strictEqual(csvCell('line1\nline2'), '"line1\nline2"');
});

test('CLI export csv: header + one row per script, quoted text', () => {
  const out = run('export', '--format', 'csv', '--industry', 'salon').trim();
  const lines = out.split('\n');
  assert.strictEqual(lines[0], 'industry_id,industry_label,script_type,hinglish,hindi');
  assert.strictEqual(lines.length, 1 + loadData().script_types.length, 'header + one row per salon script');
  assert.ok(lines[1].startsWith('salon,Salon,greeting,'));
  assert.ok(out.includes('{business_name}'), 'placeholders kept for templating');
  const all = run('export', '--format', 'csv').trim().split('\n');
  const data = loadData();
  assert.strictEqual(all.length, 1 + data.industries.length * data.script_types.length);
});

test('CLI show feedback-request exists for every industry', () => {
  const data = loadData();
  assert.ok(data.script_types.includes('feedback-request'));
  for (const ind of data.industries) {
    const out = run('show', ind.id, 'feedback-request', '--business', 'Test Business', '--customer', 'Priya');
    assert.ok(out.includes('Priya ji'), `${ind.id} feedback-request fills customer`);
    assert.ok(!out.includes('{customer_name}'));
  }
});

test('CLI export whatsapp: bold headings, placeholders filled, both languages', () => {
  const out = run('export', '--format', 'whatsapp', '--industry', 'salon',
    '--business', 'Glow Salon', '--customer', 'Priya', '--time', 'kal shaam 5 baje');
  assert.ok(out.includes('*Salon — greeting*'), 'WhatsApp *bold* heading');
  assert.ok(out.includes('*Salon — feedback-request*'));
  assert.ok(out.includes('Priya ji'), 'customer placeholder filled');
  assert.ok(!out.includes('{customer_name}'), 'no unfilled customer placeholder');
  assert.ok(!out.includes('{business_name}'), 'no unfilled business placeholder');
  assert.ok(/[\u0900-\u097F]/.test(out), 'Hindi Devanagari present');
  const blocks = out.trim().split('\n\n');
  assert.strictEqual(blocks.length, loadData().script_types.length, 'one block per salon script');
});

test('CLI export whatsapp without flags keeps placeholders for manual editing', () => {
  const out = run('export', '--format', 'whatsapp', '--industry', 'clinic');
  assert.ok(out.includes('{business_name}'));
  assert.ok(out.includes('*Clinic — missed-call-recovery*'));
  assert.ok(out.includes('miss ho gayi'));
});

test('CLI show pet-care follow-up fills placeholders', () => {
  const out = run('show', 'pet-care', 'follow-up',
    '--business', 'Happy Paws', '--customer', 'Simran', '--time', 'kal subah 10 baje');
  assert.ok(out.includes('Simran ji'));
  assert.ok(out.includes('kal subah 10 baje'));
  assert.ok(out.includes('vaccination'));
  assert.ok(out.includes('vet expert'));
});
