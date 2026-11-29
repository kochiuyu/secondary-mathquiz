// Promote only complete, source-matched browser measurements into release notes.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {automaticChecks} from '../qa/core.mjs';
import {identity} from '../src/papers/paper.mjs';
const site=new URL('../',import.meta.url),repo=new URL('../../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,site),'utf8'),json=p=>JSON.parse(read(p));
const write=(p,s)=>fs.writeFileSync(new URL(p,site),s);
const hash=createHash('sha256').update(fs.readFileSync(new URL('index.html',site))).digest('hex');
const browser=json('planning/browser-rational-foundation-run.json'),print=json('planning/rational-print-layout.json');
if(browser.sourceHash!==hash||browser.execution?.source_sha256!==hash||!browser.headlessComplete||browser.automatic.length!==automaticChecks.length||automaticChecks.some(([id])=>browser.automatic.filter(r=>r.id===id&&r.status==='pass').length!==1))throw Error('Browser evidence is incomplete or belongs to another application source.');
if(print.sourceHash!==hash||!print.pass||print.results.length!==4||print.results.some(r=>!r.pass||r.measurements.some(p=>!p.pass)))throw Error('Booklet geometry is incomplete or belongs to another application source.');
for(const r of print.results){const spec=json('samples/rational/'+r.file.slice(0,2)+'_Specification.json');if(r.fingerprint!==await identity(spec))throw Error('Booklet fingerprint does not match its specification.');}
const log=read('planning/rational-foundation-tests.txt'),tests=Number(log.match(/\btests (\d+)/)?.[1]),pass=Number(log.match(/\bpass (\d+)/)?.[1]),fail=Number(log.match(/\bfail (\d+)/)?.[1]);
if(!tests||pass!==tests||fail)throw Error('The Node suite does not have a complete passing result.');
const date=browser.execution.date,pages=print.results.reduce((n,r)=>n+r.pages,0),provenance=browser.provenance;
const aggregate={date,timezone:'Asia/Hong_Kong',version:'0.14.0',state:'foundation candidate; automated browser and HTML geometry passed; not yet published',tests:{tests,pass,fail,log:'rational-foundation-tests.txt'},source_sha256:hash,syntax:{bundle:'passed',acceptance:'passed'},browser:{defined_workflows:automaticChecks.length,observed_current_source:browser.automatic.length,pass:browser.automatic.length,fail:0,state:'headless browser workflows passed; manual observations pending',transport:browser.execution.transport,evidence:'browser-rational-foundation-run.json',provenance},print_layout:{documents:print.results.length,generated_pages:pages,measured_pages:pages,state:'headless HTML geometry and fingerprints passed',evidence:'rational-print-layout.json'},scope:{curriculum_families:60,bilingual_lessons:29,new_foundation_families:['RI01','RI02','RI03','RI04'],new_lessons:['RI-L1','RI-L2'],new_nonfoundation_families:0,new_optional_families:0,coverage_records:237,coverage_state:'planned'},independent_review:false,actual_pdf:false,physical_print:false};
write('planning/rational-foundation-checks.json',JSON.stringify(aggregate,null,2)+'\n');
const generation=json('samples/rational/generation.json');
for(const r of generation.results){r.actual_browser_layout='headless Chrome geometry passed';r.actual_pdf='pending';}
generation.state='headless HTML geometry passed; actual PDFs and physical printing separate';generation.source_sha256=hash;write('samples/rational/generation.json',JSON.stringify(generation,null,2)+'\n');
const browserCount=browser.automatic.length;
write('planning/release-rational-foundation-v1.md',`# Rational and irrational numbers — foundation candidate v0.14.0

Verified ${date} (Hong Kong). This candidate adds RI01–RI04 and RI-L1/RI-L2 in English and Traditional Chinese: 60 curriculum families and 29 bilingual author-draft lessons across nine topics. It has not yet been deployed. All 237 curriculum records remain planned.

Foundation work covers exact integer nth roots, root signs, rational/irrational classification and strict integer bounds for positive/negative nonsquare roots. Native MathML renders roots and recurring decimals. Explanations and sketches need manual review. Existing number/choice contracts and historical snapshots remain supported. Non-foundation RI05–RI08 and optional RI09 are not exposed.

All ${tests} Node tests and both bundle syntax checks pass. All ${browserCount} current-source browser workflows pass in isolated headless Chrome, including 390px lesson reflow, bilingual drafts/reload, separate manual reasons, paper snapshots and native math geometry. A build guard now checks that declared workflow IDs and actual runner steps agree; this caught the three foundation rows missing from the original definitions. The headless harness uses the real compositor clock for animation-frame-dependent checks.

All four new bilingual student/key documents pass HTML geometry checks: ${pages} A4 pages, correct numbering, working lines, footer clearance, student/key separation, rendered math and specification fingerprints. Raw reports: browser-rational-foundation-run.json and rational-print-layout.json. Aggregate: rational-foundation-checks.json. Application SHA-256: ${hash}. CI evidence: ${provenance?.url||'see raw report provenance'}.

These are automated browser measurements, not a completed manual acceptance record. Native keyboard/zoom, spoken assistive output, actual PDFs/physical printing and independent mathematics/Traditional Chinese/classroom review remain pending. Earlier release evidence retains its original source identity. This is the foundation slice, not complete Unit 4 coverage.
`);
let root=fs.readFileSync(new URL('README.md',repo),'utf8');
root=root.replace(/All 110 Node tests and both bundle syntax checks pass\.[\s\S]*?This candidate is not published to the live site\./,`All ${tests} Node tests, all ${browserCount} current-source headless browser workflows and the ${pages} generated booklet HTML pages pass. Both bundle syntax checks pass. See the release notes and raw source-matched evidence. Historical v0.13.0 reports retain their original identity. This candidate is not yet published to the live site.`);
fs.writeFileSync(new URL('README.md',repo),root);
let development=read('README.md');
development=development.replace(/All 110 Node tests and both syntax checks pass\.[\s\S]*?See planning\/release-rational-foundation-v1\.md and planning\/rational-foundation-checks\.json\./,`All ${tests} Node tests, all ${browserCount} current-source headless browser workflows and all ${pages} booklet HTML pages pass. Both syntax checks pass. Run node tools/run-headless-qa.mjs and node tools/run-headless-qa.mjs --print with an installed Chrome/ChromeDriver pair (MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER). The read-only GitHub Actions job provides these and Chinese fonts. Run node tools/record-rational-evidence.mjs only after obtaining complete, source-matched reports. Manual/PDF review remains separate. See planning/release-rational-foundation-v1.md and planning/rational-foundation-checks.json.`);
write('README.md',development);
fs.writeFileSync(new URL('planning/next-action.md',repo),`# Handoff — Unit 4 foundation candidate verified

RI01–RI04 and RI-L1/RI-L2 are implemented in English and Traditional Chinese. The candidate contains 60 curriculum families and 29 bilingual author-draft lessons across nine topics. All 237 coverage records remain planned; six development fixtures remain separate. RI05–RI09 are not yet available.

Verified ${date} (Hong Kong): all ${tests} Node tests, ${browserCount} current-source headless browser workflows and ${pages} new booklet HTML pages pass. Both bundle syntax checks pass. See site/planning/rational-foundation-checks.json and the linked raw reports/provenance. Workflow definitions and runner steps are now checked together at build time. Browser timing uses the real compositor clock. Application SHA-256: ${hash}.

The foundation candidate is ready for review before merging/publishing. Native keyboard/zoom, spoken output, actual PDF/physical printing and independent mathematics/Traditional Chinese/classroom review remain pending; do not replace those with automated geometry claims. Historical reports retain their source identity.

Then implement RI05–RI08 from planning/topics/rational.md: integrate the versioned exact-surd contract into shared marking, answer entry, sessions/backups, papers, rendering and portable/QA builds with parity tests. Keep the non-foundation route distinct from foundation defaults. Add RI09 later as optional and wholly manual. Preserve existing contracts and snapshots; never substitute a floating tolerance for irrational equality.
`);
console.log(JSON.stringify({tests:pass,browser:browserCount,pages,source_sha256:hash}));
