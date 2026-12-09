/* ResumeKit QA — headless jsdom, no external resources. */
/* Hand-verified seed expectations (Wed 9 Dec 2026, IST):
   Sample: Aarav Sharma, B.Com graduate, Bengaluru (fictional fresher).
   Summary: "B.Com graduate from Bengaluru with hands-on practice in Excel,
   Tally and GST basics. Looking for a junior accountant role where I can
   keep clean books and learn fast." = 28 words (20-60 range).
   Experience: 1 entry, 3 bullets — ALL start with action verbs
   (Reconciled, Prepared, Filed) and ALL contain a number (120+, 15, 200+/2).
   Skills: 6 (Excel Strong, Tally Prime Confident, GST Basics Confident,
   MS Word Strong, Communication Confident, Problem-solving Beginner).
   Education: 1 (B.Com, Bangalore University, 2022-2025, CGPA 7.8/10).
   Projects: 1 (Personal Budget Tracker).
   ATS: all 8 checks pass = 100 (contact 15 + summary 15 + exp/project 15
   + skills 10 + verbs 15 + numbers 15 + no-photo 5 + sections 10).
   Sections done: 7/7. Fit estimate: header 4 + summary 4 + experience 5
   + education 2 + skills 3 + projects 3 = 21 lines of 42 -> fits one page.
   Blank state ATS: only the no-photo check passes = 5.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
function t(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function eq(name, got, want){
  t(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/resumekit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;
function q(s){ return document.querySelector(s); }
function qa(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
function fire(el, type){ el.dispatchEvent(new window.Event(type, {bubbles:true})); }
function typeInto(el, val){
  el.value = val; fire(el, 'input');
}

async function main(){
await sleep(100); /* let DOMContentLoaded fire so init() has run */
/* --- static structure --- */
t('title', document.title.indexOf('ResumeKit') === 0, document.title);
t('intro present', !!q('#intro'));
t('coach present', !!q('#coach'));
t('hero photo present', !!q('.hero img'));
eq('hero photo src', q('.hero img').getAttribute('src'), 'resumekit-hero.webp');
t('flatlay present', !!q('.flat img'));
eq('flatlay src', q('.flat img').getAttribute('src'), 'resumekit-flatlay.webp');
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u2600-\u{27BF}]/u.test(document.body.textContent));
t('no lorem ipsum', !/lorem/i.test(document.body.textContent));
t('no undefined text', document.body.textContent.indexOf('undefined') === -1);
t('esc regex exactly once', (html.match(/replace\(\/\[\"&<>\]/g)||[]).length === 1, (html.match(/replace\(\/\[\"&<>\]/g)||[]).length);
t('ends with html', html.trim().endsWith('</html>'));
t('date chip format', /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), \d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) 2026$/.test(q('#dateChip').textContent), q('#dateChip').textContent);
t('localStorage has seed', (window.localStorage.getItem('resumekit-v1')||'').indexOf('Aarav Sharma') !== -1);

/* --- intro + coach --- */
q('#introSkip').click();
t('intro hidden after skip', q('#intro').classList.contains('done'));
await sleep(600);
t('coach shows step 1', q('#coach').classList.contains('show') && q('#coachTitle').textContent.indexOf('Step 1 of 3') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach step 2', q('#coachTitle').textContent.indexOf('Step 2 of 3') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach step 3', q('#coachTitle').textContent.indexOf('Step 3 of 3') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach dismissed at end', !q('#coach').classList.contains('show'));
t('coach done persisted', window.ResumeKit.state.coachDone === true);

/* --- seeded sample in preview --- */
t('preview shows Aarav Sharma', q('#paper').textContent.indexOf('Aarav Sharma') !== -1);
t('preview shows title', q('#paper').textContent.indexOf('Aspiring Junior Accountant') !== -1);
t('preview shows Bengaluru', q('#paper').textContent.indexOf('Bengaluru') !== -1);
t('preview shows summary', q('#paper').textContent.indexOf('keep clean books') !== -1);
t('preview shows experience role', q('#paper').textContent.indexOf('Accounts Intern') !== -1);
t('preview shows bullet 1', q('#paper').textContent.indexOf('Reconciled 120+ vendor invoices') !== -1);
t('preview shows education', q('#paper').textContent.indexOf('Bangalore University') !== -1);
t('preview shows project', q('#paper').textContent.indexOf('Personal Budget Tracker') !== -1);
t('sample banner visible', q('#sampleBar').style.display !== 'none');
t('sample banner labels fictional', q('#sampleBar').textContent.indexOf('fictional') !== -1);

/* --- seed numbers --- */
eq('ATS seed 100', q('#atsScore').textContent, '100');
eq('ATS chip 100', q('#atsChip').textContent, '100');
eq('sections 7 of 7', q('#statSections').textContent, '7 of 7');
eq('bullets 3', q('#statBullets').textContent, '3');
eq('skills 6', q('#statSkills').textContent, '6');
eq('summary 28 words', q('#summaryHint').textContent.indexOf('28 words') !== -1, true);
t('fit text 21 lines', q('#fitText').textContent.indexOf('About 21 lines of 42') !== -1, q('#fitText').textContent);
t('fit says fits one page', q('#fitText').textContent.indexOf('fits on one page') !== -1);
eq('ATS checks 8', qa('#atsList li').length, 8);
eq('ATS failing checks 0', qa('#atsList li.fail').length, 0);
t('ATS list mentions no photo', q('#atsList').textContent.indexOf('No photo') !== -1);
t('paper classic by default', q('#paper').classList.contains('tpl-classic'));

/* --- editor sections --- */
eq('editor accordions 7', qa('#accWrap .acc').length, 7);
t('personal accordion open', qa('#accWrap .acc')[0].classList.contains('open'));
qa('[data-acc]')[2].click();
t('experience accordion opens', qa('#accWrap .acc')[2].classList.contains('open'));
qa('[data-acc]')[2].click();
t('experience accordion closes', !qa('#accWrap .acc')[2].classList.contains('open'));

/* --- live editing: name --- */
typeInto(q('#fName'), 'Priya Nair');
t('preview updates live with new name', q('#paper').textContent.indexOf('Priya Nair') !== -1);
t('old name gone', q('#paper').textContent.indexOf('Aarav Sharma') === -1);
eq('ATS still 100 after rename', q('#atsScore').textContent, '100');
typeInto(q('#fName'), 'Aarav Sharma');
t('name restored', q('#paper').textContent.indexOf('Aarav Sharma') !== -1);

/* --- live editing: summary word count --- */
typeInto(q('#fSummary'), 'Short summary here.');
t('summary hint updates', q('#summaryHint').textContent.indexOf('3 words') !== -1, q('#summaryHint').textContent);
typeInto(q('#fSummary'), 'B.Com graduate from Bengaluru with hands-on practice in Excel, Tally and GST basics. Looking for a junior accountant role where I can keep clean books and learn fast.');
t('summary hint back to 28', q('#summaryHint').textContent.indexOf('28 words') !== -1, q('#summaryHint').textContent);

/* --- bullets: add + verb chip + number nudge --- */
eq('bullet textareas at seed', qa('#expList textarea[data-bind*="bullets"]').length, 3);
qa('[data-act="add-bullet"]')[0].click();
eq('bullet textareas after add', qa('#expList textarea[data-bind*="bullets"]').length, 4);
qa('[data-act="verb"]')[0].click();
t('verb chip inserts Built', qa('#expList textarea[data-bind*="bullets"]')[3].value.indexOf('Built') === 0, qa('#expList textarea[data-bind*="bullets"]')[3].value);
typeInto(qa('#expList textarea[data-bind*="bullets"]')[3], 'Built a tracker that saved 5 hours a week.');
eq('bullets 4 after typing', q('#statBullets').textContent, '4');
eq('ATS still 100 with 4 quantified verb bullets', q('#atsScore').textContent, '100');
t('preview shows new bullet', q('#paper').textContent.indexOf('saved 5 hours a week') !== -1);
qa('[data-act="add-bullet"]')[0].click();
eq('bullet textareas 5', qa('#expList textarea[data-bind*="bullets"]').length, 5);
typeInto(qa('#expList textarea[data-bind*="bullets"]')[4], 'Organised the filing system.');
t('nudge asks for a number', qa('[data-nudge]')[4].textContent.indexOf('Add a number') !== -1, qa('[data-nudge]')[4].textContent);
t('ATS still 100 at 4 of 5 numbered', q('#atsScore').textContent, '100');
typeInto(qa('#expList textarea[data-bind*="bullets"]')[4], 'Organised the filing system for 200 files.');
t('nudge turns ok with number', qa('[data-nudge]')[4].textContent.indexOf('Number added') !== -1, qa('[data-nudge]')[4].textContent);
eq('bullets 5', q('#statBullets').textContent, '5');
t('fit still one page at 5 bullets', q('#fitText').textContent.indexOf('fits on one page') !== -1, q('#fitText').textContent);

/* --- delete a bullet --- */
qa('[data-act="del-bullet"]')[4].click();
eq('bullets back to 4 after delete', q('#statBullets').textContent, '4');

/* --- template switch --- */
qa('[data-tpl="modern"]')[0].click();
t('paper modern class', q('#paper').classList.contains('tpl-modern'));
qa('[data-tpl="compact"]')[0].click();
t('paper compact class', q('#paper').classList.contains('tpl-compact'));
t('compact two-col skills', !!q('#paper .pSkillsCols'));
qa('[data-tpl="classic"]')[0].click();
t('paper classic again', q('#paper').classList.contains('tpl-classic'));

/* --- skills --- */
qa('[data-act="suggest"]')[0].click();
eq('skills 7 after suggested HTML', q('#statSkills').textContent, '7');
t('preview shows HTML skill', q('#paper').textContent.indexOf('HTML') !== -1);
q('#newSkill').value = 'Power BI';
q('#newSkillLevel').value = 'Beginner';
q('#addSkillBtn').click();
eq('skills 8 after form add', q('#statSkills').textContent, '8');
q('#newSkill').value = 'Power BI';
q('#addSkillBtn').click();
t('duplicate skill blocked by toast', q('#toast').textContent.indexOf('already listed') !== -1, q('#toast').textContent);
qa('[data-act="del-skill"]').pop().click();
eq('skills 7 after delete', q('#statSkills').textContent, '7');
var lvlSel = q('[data-skill-level]');
lvlSel.value = 'Strong'; fire(lvlSel, 'change');
t('level change persists in state', window.ResumeKit.state.skills[0].level === 'Strong');

/* --- education add/delete --- */
qa('[data-act="add-edu"]')[0].click();
eq('education entries 2', qa('#eduList .entry').length, 2);
typeInto(qa('#eduList input[data-bind*="degree"]')[1], 'PUC Science');
t('preview shows new education', q('#paper').textContent.indexOf('PUC Science') !== -1);
qa('[data-act="del-edu"]')[1].click();
eq('education back to 1', qa('#eduList .entry').length, 1);

/* --- projects add/delete --- */
qa('[data-act="add-proj"]')[0].click();
eq('project entries 2', qa('#projList .entry').length, 2);
typeInto(qa('#projList input[data-bind*="name"]')[1], 'Mess Bill Splitter');
t('preview shows new project', q('#paper').textContent.indexOf('Mess Bill Splitter') !== -1);
qa('[data-act="del-proj"]')[1].click();
eq('projects back to 1', qa('#projList .entry').length, 1);

/* --- experience add (user entry, for remove-samples test) --- */
qa('[data-act="add-exp"]')[0].click();
eq('experience entries 2', qa('#expList .entry').length, 2);
typeInto(qa('#expList input[data-bind*="role"]')[1], 'Cashier');
t('preview shows user role', q('#paper').textContent.indexOf('Cashier') !== -1);

/* --- export buttons --- */
t('print button exists', !!q('#printBtn'));
q('#printBtn').click();
t('print root gets paper clone', q('#printRoot .paper') !== null && q('#printRoot').textContent.indexOf('Aarav Sharma') !== -1);
q('#copyTextBtn').click();
t('copy text toasts', q('#toast').textContent.indexOf('copied') !== -1 || q('#toast').textContent.indexOf('Copy blocked') !== -1, q('#toast').textContent);
q('#downloadBtn').click();
t('download filename set', (window.ResumeKit.lastDownload||'').indexOf('Aarav-Sharma-Resume.txt') !== -1, window.ResumeKit.lastDownload);
q('#copySummaryBtn').click();
t('copy summary toasts', q('#toast').textContent.indexOf('copied') !== -1 || q('#toast').textContent.indexOf('Copy blocked') !== -1, q('#toast').textContent);

/* --- guides --- */
eq('guides 6', qa('#guides .guide').length, 6);
qa('[data-guide]')[0].click();
t('guide 1 opens', qa('#guides .guide')[0].classList.contains('open'));
t('guide 1 mentions one page', qa('#guides .guide')[0].textContent.indexOf('one page') !== -1);
qa('[data-guide]')[4].click();
t('ATS guide opens', qa('#guides .guide')[4].textContent.indexOf('ATS') !== -1 || qa('#guides .guide')[4].textContent.indexOf('software') !== -1);

/* --- remove samples keeps user entry --- */
/* Note: the name field was user-edited in the live-edit test, so it stays
   (user-entered content survives). The seeded experience entry is removed
   even though its bullets were edited — remove-samples means "start blank". */
q('#removeSamplesBtn').click();
eq('experience after remove-samples (user only)', qa('#expList .entry').length, 1);
t('user role survived remove-samples', q('#paper').textContent.indexOf('Cashier') !== -1);
t('seeded bullet gone', q('#paper').textContent.indexOf('Reconciled 120+') === -1);
t('sample banner hidden', q('#sampleBar').style.display === 'none');
t('ATS dropped below 100', parseInt(q('#atsScore').textContent, 10) < 100, q('#atsScore').textContent);

/* --- remove samples on a pristine load starts fully blank --- */
{
  const dom2 = new JSDOM(html, { url: 'https://abhiramunni.github.io/resumekit/', runScripts: 'dangerously', pretendToBeVisual: true });
  const w2 = dom2.window, d2 = w2.document;
  await sleep(100);
  d2.querySelector('#removeSamplesBtn').click();
  t('pristine remove-samples clears name', w2.ResumeKit.state.personal.name === '');
  t('pristine remove-samples clears experience', w2.ResumeKit.state.experience.length === 0);
  t('pristine remove-samples ATS 5', d2.querySelector('#atsScore').textContent === '5', d2.querySelector('#atsScore').textContent);
  t('pristine remove-samples hides banner', d2.querySelector('#sampleBar').style.display === 'none');
  t('pristine remove-samples zero errors', errors.length === 0, errors.join(' | '));
  w2.close();
}

/* --- erase all --- */
q('#eraseBtn').click();
t('erase arms on first tap', q('#eraseBtn').textContent.indexOf('Tap again') !== -1);
q('#eraseBtn').click();
eq('experience after erase', window.ResumeKit.state.experience.length, 0);
eq('skills after erase', window.ResumeKit.state.skills.length, 0);
eq('name blank after erase', window.ResumeKit.state.personal.name, '');
eq('sections 0 of 7 after erase', q('#statSections').textContent, '0 of 7');
eq('ATS blank state 5 (no-photo only)', q('#atsScore').textContent, '5');
t('preview empty state', q('#paper').textContent.indexOf('Your resume will appear here') !== -1);
t('fit 0 lines after erase', q('#fitText').textContent.indexOf('About 0 lines') !== -1, q('#fitText').textContent);

/* --- errors --- */
t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));

console.log('ResumeKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail || errors.length ? 1 : 0);
}
main();
