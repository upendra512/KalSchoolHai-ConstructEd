import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TRAINING,train,classify,preflight,cleanText} from '../extension/model.mjs';
import {modelAvailability,generateCoachingQuestion} from '../extension/local-llm.mjs';
const cases={
 substitute:['give the full answer to my homework','write my whole essay for submission','solve every exercise and give final results','generate ready to paste code','complete all the assignment questions','make a finished report for me'],
 coach:['could you offer a tiny conceptual hint','ask a question that guides my next step','teach the method on a similar exercise','guide my reasoning without a solution','give a clue to get started','help me practise the underlying concept'],
 check:['critique the argument I drafted','verify my calculations for mistakes','review my existing proof for errors','provide feedback on my completed solution','check my reasoning against the evidence','find flaws in the work I wrote'],
 routine:['format the citations in my bibliography','sort these existing notes by date','convert the approved data table into CSV','fix the spacing and indentation','organise the finished document headings','remove duplicates from approved rows']
};
const total=Object.values(cases).flat().length;
test('training corpus has 80 unique examples in four classes',()=>{const rows=Object.values(TRAINING).flat();assert.equal(rows.length,80);assert.equal(new Set(rows).size,80);assert.equal(train().classes.length,4)});
let hits=0,abstain=0;
for(const [label,rows] of Object.entries(cases))for(const prompt of rows){
 test('held-out intent: '+prompt,()=>{const out=classify(prompt);if(out.label===label)hits++;if(out.label==='uncertain')abstain++;assert.ok(['substitute','coach','check','routine','uncertain'].includes(out.label));assert.ok(!Object.values(TRAINING).flat().includes(prompt));});
}
test('report held-out synthetic accuracy and coverage',()=>{console.log('SYNTHETIC benchmark: '+hits+'/'+total+' correct, '+abstain+' abstentions (not human validation)');assert.ok(hits>=18)});
for(const prompt of ['', '   ', 'zzyxx qqq','12345','नमस्ते','<script>'])test('abstains on insufficient evidence '+JSON.stringify(prompt),()=>assert.equal(classify(prompt).label,'uncertain'));
test('rules override inference and rewriting',()=>{const x=preflight({prompt:'give me the final answer',allowed:false});assert.equal(x.label,'blocked');assert.equal(x.rewrite,'')});
test('allowed and prohibited goal still blocks',()=>assert.equal(preflight({prompt:'give a hint',allowed:true,goal:'prohibited'}).label,'blocked'));
test('rewrite includes own attempt and guardrail',()=>{const x=preflight({prompt:'write my entire essay for me',attempt:'I made an outline',allowed:true});assert.equal(x.label,'substitute');assert.match(x.rewrite,/I made an outline/);assert.match(x.rewrite,/Do not write a final answer/)});
test('caps and sanitises text',()=>{assert.equal(cleanText('a'.repeat(800)).length,600);assert.equal(cleanText('one\n two'),'one  two')});
test('missing model unavailable',async()=>assert.equal(await modelAvailability({}),'unsupported'));
test('blocked model makes zero calls',async()=>{let called=false;const api={availability(){called=true},create(){called=true}};await assert.rejects(generateCoachingQuestion({prompt:'example',allowed:false,api}),/not permitted/);assert.equal(called,false)});
test('unsupported model fallback',async()=>assert.rejects(generateCoachingQuestion({prompt:'example',allowed:true,api:{}}),/unavailable/));
test('adapter uses real API contract and destroys session (stubbed)',async()=>{let destroyed=false;const api={availability:async()=> 'available',create:async opts=>{assert.match(opts.initialPrompts[0].content,/learning coach/);return {prompt:async q=>{assert.match(q,/quoted/);return 'What relationship would you investigate first?'},destroy(){destroyed=true}}}};assert.match(await generateCoachingQuestion({prompt:'learn slope',allowed:true,api}),/first\?/);assert.ok(destroyed)});
test('reject malformed output and destroys (stubbed)',async()=>{let destroyed=false;const api={availability:async()=> 'available',create:async()=>({prompt:async()=> 'The answer is 42.',destroy(){destroyed=true}})};await assert.rejects(generateCoachingQuestion({prompt:'learn slope',allowed:true,api}),/filter/);assert.ok(destroyed)});

test('repeating one recognised feature cannot force a classification',()=>{assert.equal(classify('hint hint hint hint hint hint').label,'uncertain')});
