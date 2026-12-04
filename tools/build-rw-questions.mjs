// Builds app/questions-rw.js from tools/reading-writing/questions.json (the reviewed Reading and Writing bank).
// Run: node tools/build-rw-questions.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const source = JSON.parse(readFileSync(new URL('./reading-writing/questions.json', import.meta.url), 'utf8'));

const DOMAIN_IDS = {
  'Information and Ideas': 'info',
  'Craft and Structure': 'craft',
  'Expression of Ideas': 'expression',
  'Standard English Conventions': 'conventions'
};

// Rough difficulty by item family: short single-scene drills, two-group trials, then the longer
// competing-explanation and archive items. Not calibrated with students yet.
const difficultyFor = family => family.startsWith('rw2-') || family.startsWith('sat-length') ? 'advanced' : family.startsWith('study') ? 'medium' : 'foundation';

const HINTS = {
  'Central Ideas and Details': 'Say the main point in your own words before you look at the choices. The right answer covers the whole text, not one detail.',
  'Inferences': 'Pick the conclusion the text proves on its own. Cross out choices that go further than the evidence, such as claims about speed, preference, or other situations.',
  'Command of Evidence (Textual)': 'Find the sentence in Text 2 that does the work, then choose the conclusion it directly supports.',
  'Command of Evidence (Quantitative)': 'Read the table labels first, then check every number in a choice against the table. Compare percentages, not raw counts, when the groups differ in size.',
  'Words in Context': 'Cover the word and think of your own word that fits the sentence. Then pick the choice closest to it, even if it is not the word’s most common meaning.',
  'Text Structure and Purpose': 'Ask what job the sentence does for the rest of the text: does it give an example, a cause, a test, or a result?',
  'Cross-Text Connections': 'Decide whether the second writer agrees, disagrees, or adds a condition, then find the choice that names that exact move.',
  'Transitions': 'Name the relationship between the two sentences first: result, contrast, example, or next step. Then pick the transition that signals it.',
  'Rhetorical Synthesis': 'Reread the student’s goal. The right answer achieves that goal and uses only accurate information from the notes.',
  'Boundaries': 'Check whether each side of the blank is a complete sentence. A colon or semicolon needs a complete sentence before it; a comma alone can’t join two complete sentences.',
  'Form, Structure, and Sense': 'Find the subject and the time frame, and check that list items match each other in form.',
  'Subject–verb agreement': 'Find the real subject. Skip over phrases like “of the reports” or “sent by the team” and match the verb to the subject.'
};

// "First-try successes / A: 19 / B: 11" becomes a two-column table so the app can show it as one.
function normalizePassage(text) {
  return text.replace(/(^|\n\n)([^\n|•]+)\n((?:[^\n|•]+: \d+\n?)+)$/, (match, lead, title, rows) => {
    const body = rows.trim().split('\n').map(line => line.replace(/: (\d+)$/, ' | $1'));
    return `${lead}Aid | ${title.trim()}\n${body.join('\n')}`;
  });
}

// SAT-length questions (tools/reading-writing/sat-length/batch-*.txt): one passage of about 25-150 words each,
// written for the timed practice tests. In the source the key is always choice A; positions are shuffled here
// with a fixed seed so every key letter appears about equally often and rebuilding never moves an answer.
const SKILL_DOMAINS = {
  'Central Ideas and Details': 'Information and Ideas', 'Inferences': 'Information and Ideas',
  'Command of Evidence (Textual)': 'Information and Ideas', 'Command of Evidence (Quantitative)': 'Information and Ideas',
  'Words in Context': 'Craft and Structure', 'Text Structure and Purpose': 'Craft and Structure', 'Cross-Text Connections': 'Craft and Structure',
  'Transitions': 'Expression of Ideas', 'Rhetorical Synthesis': 'Expression of Ideas',
  'Boundaries': 'Standard English Conventions', 'Form, Structure, and Sense': 'Standard English Conventions'
};
function seeded(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}
function parseSatLength() {
  const dir = new URL('./reading-writing/sat-length/', import.meta.url);
  const files = readdirSync(dir).filter(name => /^batch-\d+\.txt$/.test(name)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)));
  const blocks = files.flatMap(name => readFileSync(new URL(name, dir), 'utf8').split(/\n---\n/).map(text => [name, text.trim()]).filter(([, text]) => text));
  const random = seeded(20261204);
  let order = [];
  return blocks.map(([file, text], n) => {
    const fields = {};
    let key = null;
    for (const line of text.split('\n')) {
      const m = line.match(/^(skill|P|Q|A|B|C|D|E): ?(.*)$/);
      if (m) { key = m[1]; fields[key] = m[2]; } else if (key === 'P') fields.P += '\n' + line;
      else throw new Error(`${file}, question ${n + 1}: stray line “${line}”`);
    }
    for (const k of ['skill', 'P', 'Q', 'A', 'B', 'C', 'D', 'E']) if (!fields[k]?.trim()) throw new Error(`${file}, question ${n + 1}: missing ${k}`);
    if (!SKILL_DOMAINS[fields.skill]) throw new Error(`${file}, question ${n + 1}: unknown skill ${fields.skill}`);
    if (!order.length) order = [0, 1, 2, 3].map(i => [random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
    const answerAt = order.pop();
    const wrong = [fields.B, fields.C, fields.D].map(choice => [random(), choice]).sort((a, b) => a[0] - b[0]).map(([, choice]) => choice);
    const choices = [...wrong.slice(0, answerAt), fields.A, ...wrong.slice(answerAt)];
    return {
      id: `RW-${1401 + n}`,
      domain: SKILL_DOMAINS[fields.skill],
      skill: fields.skill,
      family: `sat-length-${fields.skill.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '')}`,
      passage: fields.P.trim(),
      question: fields.Q.trim(),
      choices: choices.map(choice => choice.trim()),
      answer: 'ABCD'[answerAt],
      explanation: fields.E.trim(),
      satLength: true
    };
  });
}
source.push(...parseSatLength());

const questions = source.map(item => ({
  id: item.id,
  domain: DOMAIN_IDS[item.domain],
  skill: item.skill,
  difficulty: difficultyFor(item.family),
  family: item.family,
  passage: normalizePassage(item.passage),
  prompt: item.question,
  options: item.choices,
  answer: 'ABCD'.indexOf(item.answer),
  explanation: item.explanation,
  ...(item.satLength ? { satLength: true } : {})
}));

for (const q of questions) {
  if (!q.domain || q.answer < 0 || q.options.length !== 4 || !HINTS[q.skill]) throw new Error(`Bad item ${q.id}`);
}

// The diagnostic: 4 questions per domain, one per family, spread across skills and difficulty.
const DIAGNOSTIC = ['RW-0383', 'RW-0728', 'RW-1225', 'RW-1121', 'RW-0301', 'RW-1094', 'RW-1326', 'RW-0738', 'RW-0002', 'RW-1051', 'RW-0131', 'RW-1263', 'RW-0960', 'RW-1084', 'RW-0838', 'RW-1240'];
for (const id of DIAGNOSTIC) {
  const q = questions.find(item => item.id === id);
  if (!q) throw new Error(`Missing diagnostic ${id}`);
  q.diagnostic = true;
}

writeFileSync(new URL('../app/questions-rw.js', import.meta.url),
  `// Generated by tools/build-rw-questions.mjs from tools/reading-writing/questions.json. Do not edit by hand.\n` +
  `// Original Reading and Writing practice questions aligned to publicly described SAT skills. Not copied from or endorsed by College Board.\n` +
  `window.SCORELEAP_RW_HINTS = ${JSON.stringify(HINTS)};\n` +
  `window.SCORELEAP_RW_QUESTIONS = ${JSON.stringify(questions)};\n`);
const count = key => questions.reduce((acc, q) => (acc[q[key]] = (acc[q[key]] || 0) + 1, acc), {});
console.log(questions.length, count('domain'), count('difficulty'));
const satLength = questions.filter(q => q.satLength);
console.log('SAT-length:', satLength.length, satLength.reduce((acc, q) => (acc[q.skill] = (acc[q.skill] || 0) + 1, acc), {}), 'keys', satLength.reduce((acc, q) => (acc[q.answer] = (acc[q.answer] || 0) + 1, acc), {}));
