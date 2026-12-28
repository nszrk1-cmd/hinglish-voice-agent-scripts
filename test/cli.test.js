'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('child_process');
const path = require('path');
const { loadData, fill } = require('../bin/cli.js');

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
