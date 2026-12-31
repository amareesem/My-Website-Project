const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('program comparison includes all three paths and their distinct support', () => {
  const comparison = html.match(/<div id="program-comparison"[\s\S]*?<\/table>/);
  assert.ok(comparison);
  for (const program of ['PEAK Trailhead', 'PEAK Expedition', 'PEAK 2-Year Journey']) {
    assert.match(comparison[0], new RegExp(`<th scope="col">${program}</th>`));
    assert.equal((comparison[0].match(new RegExp(`aria-hidden="true">${program}</span>`, 'g')) || []).length, 8);
  }
  assert.match(comparison[0], /26 weekly modules across six monthly Basecamps/);
  assert.match(comparison[0], /About 52 weekly modules across six Basecamps/);
  assert.match(comparison[0], /TruAge again in month 23/);
  assert.match(html, /goToSection\('program','program-comparison'\)/);
});

test('investment prices and upgrade quote match the replacement copy', () => {
  const table = html.match(/<caption>Program pricing<\/caption>[\s\S]*?<\/table>/);
  assert.ok(table);
  for (const [program, card, cash] of [
    ['PEAK 2-Year Journey (24 months)', '$16,650', '$16,000'],
    ['PEAK Expedition (12 months)', '$13,900', '$13,365'],
    ['PEAK Trailhead (6 months, self-guided)', '$8,500', '$8,173']
  ]) {
    const row = table[0].split('</tr>').find(item => item.includes(program));
    assert.ok(row, program);
    assert.ok(row.includes(`aria-hidden="true">Card</span>${card}`), program);
    assert.ok(row.includes(`aria-hidden="true">Cash or check</span>${cash}`), program);
  }
  assert.match(html, /full \$8,500 is credited toward PEAK Expedition and you pay \$5,400 more/);
});

test('introductory videos do not preload on the homepage', () => {
  const videos = html.match(/<video class="about-video"[^>]+>/g) || [];
  assert.equal(videos.length, 2);
  for (const video of videos) assert.match(video, /preload="none"/);
});

test('email signup is available in the requested program and contact locations', () => {
  const formUrl = 'https://link.peakcognitivelongevity.com/widget/form/HHOTwxuO0dmsCvMv06dR';
  const program = html.split('<div class="page" id="page-program">')[1].split('<!-- EVIDENCE -->')[0];
  const contact = html.split('<div class="page" id="page-contact">')[1].split('<div class="page ebook-page"')[0];
  assert.match(program, /Want to know more about our program\? Join our email list\.[\s\S]*?title="Program email list signup"[\s\S]*?Book Your Consultation/);
  assert.match(contact, /We typically respond within one business day\.[\s\S]*?Want to find out more\? Join our email list here\.[\s\S]*?title="Contact email list signup"/);
  assert.ok(program.includes(`src="${formUrl}"`));
  assert.ok(contact.includes(`src="${formUrl}"`));
});
