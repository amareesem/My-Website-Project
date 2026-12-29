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
