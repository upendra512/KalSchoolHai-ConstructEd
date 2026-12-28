import test from 'node:test';import assert from 'node:assert/strict';
import {DOMAINS,FAMILIES,PHASES,choicesFor} from '../content.mjs';
import {fresh,createSession,taskFor,nextTask,recoveryTask,submit,saveDraft,score,summary,recommend,due,nextReview,DAY,assistance,advise,boundedPrompt,exportData,validateEvidence,cohort,cohortAudit,csv,loadState,storeState,STORE} from '../engine.mjs';
const base=1000000;
function ans(s,p,i,{correct=true,level=0,external=false,now=base+10,confidence=75}={}){
 const t=taskFor(s,p,i);return submit(s,{phase:p,index:i,choice:correct?t.answer:t.choices.find(c=>c!==t.answer),level,external,confidence,elapsed:1000},now);
}
function run(domain='number',config={}){let s=createSession(domain,base,3);for(const p of ['baseline','assisted','transfer'])for(let i=0;i<2;i++)s=ans(s,p,i,{level:p==='assisted'?2:0,...(config[p]||{})});return s;}
test('six skill domains, two families each',()=>{assert.equal(DOMAINS.length,6);for(const d of DOMAINS)assert.equal(FAMILIES.filter(f=>f.domain===d.id).length,2)});
for(const f of FAMILIES)for(const [i,v] of f.variants.entries())test(`content ${f.id} form ${i+1}: unique choices and complete guidance`,()=>{assert.ok(v.question&&v.why);assert.equal(v.choices.length,4);assert.equal(new Set(v.choices).size,4);assert.equal(v.choices.filter(c=>c===v.answer).length,1);assert.equal(v.hints.length,3);assert.deepEqual(new Set(choicesFor(v,15)),new Set(v.choices));assert.deepEqual(choicesFor(v,15),choicesFor(v,15))});
test('arithmetic answer keys independently verified',()=>{assert.deepEqual(FAMILIES.find(f=>f.id==='discount').variants.map(x=>x.answer),['₹880','₹1870','₹1620','₹2200','₹2700']);assert.deepEqual(FAMILIES.find(f=>f.id==='rate').variants.map(x=>x.answer),['Option A','Option B','Option B','Option A','Option B'])});
test('every seed rotates distinct forms for all five phases',()=>{for(const d of DOMAINS)for(let seed=0;seed<10;seed++){const s=createSession(d.id,base,seed);for(let i=0;i<2;i++)assert.equal(new Set(PHASES.map(p=>taskFor(s,p,i).variant)).size,5)}});
test('unknown domain rejected',()=>assert.throws(()=>createSession('x',base,1)));
test('negative clock rejected',()=>assert.throws(()=>createSession('number',-1,1)));
test('negative seed rejected',()=>assert.throws(()=>createSession('number',base,-1)));
test('transfer cannot start early',()=>assert.throws(()=>ans(createSession('number',base,1),'transfer',0)));
test('assisted cannot start early',()=>assert.throws(()=>ans(createSession('number',base,1),'assisted',0)));
test('baseline must start at index zero',()=>assert.throws(()=>ans(createSession('number',base,1),'baseline',1)));
test('bad choice rejected',()=>assert.throws(()=>submit(createSession('number',base,1),{phase:'baseline',index:0,choice:'no',confidence:75},base+1)));
test('confidence must be defined',()=>assert.throws(()=>ans(createSession('number',base,1),'baseline',0,{confidence:0})));
test('no in-app assistance in baseline',()=>assert.throws(()=>ans(createSession('number',base,1),'baseline',0,{level:1})));
test('assistance level bounded',()=>assert.throws(()=>saveDraft(createSession('number',base,1),'baseline',0,5)));
test('assistance tracking preserves highest level',()=>{let s=createSession('number',base,1);s=ans(s,'baseline',0);s=ans(s,'baseline',1);s=saveDraft(s,'assisted',0,4,false,base+10);s=saveDraft(s,'assisted',0,1,false,base+10);assert.equal(s.draft['assisted:0'].level,4);assert.throws(()=>ans(s,'assisted',0,{level:1}));s=ans(s,'assisted',0,{level:4});assert.equal(s.records.at(-1).level,4)});
test('external use cannot be erased',()=>{let s=createSession('number',base,1);s=saveDraft(s,'baseline',0,0,true,base+1);s=saveDraft(s,'baseline',0,0,false,base+1);assert.throws(()=>ans(s,'baseline',0));s=ans(s,'baseline',0,{external:true});assert.equal(summary(s).baseline.n,0)});
test('duplicate attempt rejected and original immutable',()=>{let s=createSession('number',base,1),n=ans(s,'baseline',0);assert.equal(s.records.length,0);assert.throws(()=>ans(n,'baseline',0));assert.equal(n.records.length,1)});
test('correctness calculated, not caller supplied',()=>{let s=ans(createSession('number',base,1),'baseline',0,{correct:false});assert.equal(s.records[0].correct,false)});
test('missing evidence gives null not zero',()=>{const m=summary(createSession('number',base,1));assert.equal(m.gap,null);assert.equal(m.baseline.pct,null);assert.equal(m.change,null)});
test('valid matched score and gap calculation',()=>{const m=summary(run('logic',{baseline:{correct:false},transfer:{correct:false}}));assert.equal(m.baseline.pct,0);assert.equal(m.assisted.pct,100);assert.equal(m.transfer.pct,0);assert.equal(m.gap,100);assert.equal(m.change,0);assert.equal(m.valid,true)});
test('all external baseline records excluded',()=>{const m=summary(run('reading',{baseline:{external:true}}));assert.equal(m.baseline.n,0);assert.equal(m.valid,false);assert.equal(m.gap,null)});
test('external transfer disables paired comparison',()=>assert.equal(summary(run('reading',{transfer:{external:true}})).valid,false));
test('assistance-free contrast explicitly identified',()=>assert.equal(recommend(run('number',{assisted:{level:0}})).kind,'contrast'));
test('worked examples counted separately',()=>assert.equal(summary(run('critical',{assisted:{level:4}})).worked,2));
test('recommends gradual fade for high gap',()=>assert.equal(recommend(run('critical',{transfer:{correct:false}})).kind,'fade'));
test('recommends build for low assisted and transfer',()=>assert.equal(recommend(run('critical',{assisted:{correct:false},transfer:{correct:false}})).kind,'build'));
test('recommends maintain on strong transfer',()=>assert.equal(recommend(run()).kind,'maintain'));
test('insufficient records never yield mastery',()=>assert.equal(recommend(createSession('number',base,1)).kind,'collect'));
test('confidence error valid and bounded',()=>{const m=summary(run());assert.ok(m.brier>=0&&m.brier<=1)});
test('delayed unavailable before 24 hours',()=>{const s=run();assert.equal(nextTask(s,s.finished+DAY-1),null);assert.equal(due(s,s.finished+DAY-1),false);assert.throws(()=>ans(s,'delayed',0,{now:s.finished+DAY-1}))});
test('delayed unlocks exactly 24 hours',()=>{let s=run();assert.equal(nextReview(s),s.finished+DAY);assert.deepEqual(nextTask(s,s.finished+DAY),{phase:'delayed',index:0});s=ans(s,'delayed',0,{now:s.finished+DAY});assert.equal(summary(s).delayedChange,null);s=ans(s,'delayed',1,{now:s.finished+DAY});assert.equal(summary(s).delayed.pct,100);assert.equal(summary(s).delayedChange,0);assert.equal(nextReview(s),null)});
test('recovery has separate fifth forms',()=>{let s=run();assert.deepEqual(recoveryTask(s),{phase:'recovery',index:0});s=ans(s,'recovery',0,{level:2});s=ans(s,'recovery',1,{level:1});assert.equal(recoveryTask(s),null);assert.equal(summary(s).transfer.pct,100);assert.equal(summary(s).recovery.n,2)});
test('recovery unavailable before transfer',()=>assert.equal(recoveryTask(createSession('number',base,1)),null));
test('invalid assistance lookup returns null',()=>assert.equal(assistance(taskFor(createSession('number',base,1),'assisted',0),8),null));
test('all five assistance modes behave',()=>{const t=taskFor(createSession('number',base,1),'assisted',0);assert.equal(assistance(t,0),null);for(let i=1;i<=3;i++)assert.equal(assistance(t,i),t.hints[i-1]);assert.equal(assistance(t,4),t.why)});
test('advisor respects AI prohibition',()=>assert.equal(advise('essay','learn',false).steps.length,0));
test('advisor rejects unknown task',()=>assert.equal(advise('unknown','learn',true),null));
test('advisor retains human judgment',()=>assert.ok(advise('essay','learn',true).steps.some(([t,k])=>t==='Form a thesis'&&k==='human')));
test('export omits private reflection and identifier',()=>{const doc=exportData({...fresh(),reflection:{habit:'PRIVATE',goal:'SECRET'},sessions:[run()]},base+100);const json=JSON.stringify(doc);assert.ok(!json.includes('PRIVATE')&&!json.includes('SECRET'));assert.equal(doc.sessions[0].id,undefined)});
test('export reconciliation recomputes results',()=>{const s=run(),doc=exportData({...fresh(),sessions:[s]});assert.deepEqual(summary(validateEvidence(doc)[0]),summary(s))});
test('tampered exported correctness is rejected',()=>{const doc=exportData({...fresh(),sessions:[run()]});doc.sessions[0].records[0].correct=false;assert.throws(()=>validateEvidence(doc))});
test('tampered form is rejected',()=>{const doc=exportData({...fresh(),sessions:[run()]});doc.sessions[0].records[0].variant=99;assert.throws(()=>validateEvidence(doc))});
test('invalid export schema rejected',()=>assert.throws(()=>validateEvidence({schema:'random'})));
test('cohort separates incomplete records',()=>{const doc=exportData({...fresh(),sessions:[run(),createSession('number',base,2)]});const x=cohort([doc])[0];assert.equal(x.sessions,2);assert.equal(x.matched,1);assert.equal(x.transfer,100)});
test('empty cohort has null not invented scores',()=>{assert.equal(cohort([])[0].transfer,null)});
test('CSV omits free text, includes assistance',()=>{const x=csv({...fresh(),sessions:[run()]});assert.equal(x.split('\n').length,7);assert.ok(x.includes('assistance,external'));assert.ok(!x.includes('PRIVATE'))});
test('storage round-trip retains evidence',()=>{let data;const st={setItem:(k,v)=>{data=v},getItem:()=>data};const state={...fresh(),sessions:[run()]};assert.equal(storeState(st,state),true);assert.equal(summary(loadState(st).sessions[0]).gap,0)});
test('corrupt storage fails safely',()=>assert.deepEqual(loadState({getItem:()=>'{bad'}),fresh()));
test('storage quota failure reported',()=>assert.equal(storeState({setItem:()=>{throw Error('quota')}},fresh()),false));

test('bounded prompt refuses prohibited AI',()=>assert.equal(boundedPrompt('task','goal',false),null));
test('bounded prompt asks for hints and preserves learner attempt',()=>{const p=boundedPrompt('loops','debugging',true,'I ran one test');assert.ok(p.includes('I ran one test')&&p.includes('Do not produce a final answer'));assert.equal(boundedPrompt('','x',true),null)});
test('chronological evidence rejects reverse timestamps',()=>{let s=ans(createSession('number',base,1),'baseline',0);assert.throws(()=>ans(s,'baseline',1,{now:base+1}))});

const docOf=(...sessions)=>exportData({...fresh(),sessions});
test('cohort merges the same session across overlapping exports',()=>{
 const s=run(),other=run('logic'),a=cohortAudit([docOf(s),docOf(s,other)]);
 assert.equal(a.snapshots,3);assert.equal(a.accepted,2);assert.equal(a.merged,1);assert.equal(a.domains[0].matched,1);
});
test('cohort uses longest compatible snapshot regardless of import order',()=>{
 const complete=run(),partial={...complete,finished:null,records:complete.records.slice(0,2)};
 for(const docs of [[docOf(complete),docOf(partial)],[docOf(partial),docOf(complete)]]){
  const a=cohortAudit(docs);assert.equal(a.accepted,1);assert.equal(a.merged,1);assert.equal(a.conflicts,0);assert.equal(a.domains[0].matched,1);
 }
});
test('cohort preserves delayed extension of an earlier snapshot',()=>{
 const s=run();let delayed=ans(s,'delayed',0,{now:s.finished+DAY});delayed=ans(delayed,'delayed',1,{now:s.finished+DAY});
 const a=cohortAudit([docOf(s),docOf(delayed)]);assert.equal(a.domains[0].delayedCount,1);assert.equal(a.accepted,1);
});
test('valid but divergent snapshots are quarantined not cherry-picked',()=>{
 const good=run(),bad=run('number',{baseline:{correct:false}}),other=run('logic');
 for(const docs of [[docOf(good),docOf(bad,other)],[docOf(bad,other),docOf(good)]]){
  const a=cohortAudit(docs);assert.equal(a.conflicts,1);assert.equal(a.excluded,2);assert.equal(a.accepted,1);assert.equal(a.domains[0].transfer,null);
 }
});
test('third conflicting snapshot cannot restore a quarantined session',()=>{
 const s=run(),fork=run('number',{transfer:{confidence:25}});
 const a=cohortAudit([docOf(s),docOf(fork),docOf(s)]);assert.equal(a.excluded,3);assert.equal(a.accepted,0);
});
test('different seed or domain is a separate session',()=>{
 const first=run(),second=createSession('number',base,4),third=run('logic');
 assert.equal(cohortAudit([docOf(first,second,third)]).accepted,3);
});
test('actual assistance separately counted from phase completion',()=>{
 const actual=run(),none=run('logic',{assisted:{level:0}}),audit=cohortAudit([docOf(actual,none)]);
 assert.equal(audit.domains[0].supported,1);assert.equal(audit.domains[1].matched,1);assert.equal(audit.domains[1].supported,0);
});
test('empty audit never creates evidence',()=>{const a=cohortAudit([]);assert.equal(a.accepted,0);assert.equal(a.conflicts,0);assert.equal(a.domains[0].transfer,null)});
test('invalid snapshot is rejected before reconciliation',()=>{const doc=docOf(run());doc.sessions[0].records[0].correct=false;assert.throws(()=>cohortAudit([doc]))});
