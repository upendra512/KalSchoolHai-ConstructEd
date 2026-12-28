import {CASES,caseById,REPAIR_PREDICTIONS} from './reasoning-content.mjs';
import {DOMAINS} from './content.mjs';
export const REASON_STORE='skillback-reasoning-v1', REASON_SCHEMA='skillback-reasoning-evidence-v1';
export const STAGES=['initial-answer','initial-reason','repair','transfer-answer','transfer-reason'];
const isTime=x=>Number.isSafeInteger(x)&&x>=0;
const confidenceValues=[25,50,75,100];
export function newRun(caseId,now=Date.now(),seed=Math.floor(Math.random()*2147483647)){
 if(!caseById(caseId)||!isTime(now)||!Number.isSafeInteger(seed)||seed<0)throw Error('Invalid reasoning session');
 return {id:'r-'+now.toString(36)+'-'+seed.toString(36),caseId,seed,created:now,events:[]};
}
export const nextStage=run=>STAGES[run.events.length]||null;
export function formFor(run,stage){
 if(!STAGES.includes(stage)||stage==='repair')throw Error('Unknown question step');
 const c=caseById(run.caseId);if(!c)throw Error('Unknown case');
 return stage.startsWith('initial')?c.initial:c.transfer;
}
export function orderedOptions(run,stage){
 const f=formFor(run,stage),values=stage.endsWith('answer')?f.answers:f.reasons.map(r=>r.text);
 const offset=(run.seed%values.length+STAGES.indexOf(stage))%values.length;
 return values.map((_,i)=>{const key=(i+offset)%values.length;return {key,text:values[key]}}); 
}
export function predictionOptions(run){
 const pred=REPAIR_PREDICTIONS[run.caseId];if(!pred)throw Error('Unknown counterexample');
 const offset=run.seed%pred.options.length;
 return pred.options.map((_,i)=>{const key=(i+offset)%pred.options.length;return {key,text:pred.options[key]}});
}
export function recordStep(run,input,now=Date.now()){
 const stage=nextStage(run);
 if(!stage||input?.stage!==stage)throw Error('Out-of-order or already locked reasoning step');
 if(!isTime(now)||now<run.created||now<(run.events.at(-1)?.at??run.created))throw Error('Invalid step timestamp');
 let event={stage,at:now};
 if(stage==='repair'){
  // The optional field preserves replay of older five-event evidence files.
  // New UI requires a prediction before reveal, then records it as formative practice.
  if(input.prediction!==undefined){
   if(!Number.isInteger(input.prediction)||!predictionOptions(run).some(x=>x.key===input.prediction))throw Error('Invalid counterexample prediction');
   event.prediction=input.prediction;
  }
 }else{
  const opts=orderedOptions(run,stage);
  if(!Number.isInteger(input.choice)||!opts.some(x=>x.key===input.choice)||typeof input.external!=='boolean')throw Error('Choose a valid response and disclose outside assistance');
  event={...event,choice:input.choice,external:input.external};
  if(stage.endsWith('answer')){
   if(!confidenceValues.includes(input.confidence))throw Error('Choose your confidence level');
   event.confidence=input.confidence;
  }
 }
 return {...run,events:[...run.events,event]};
}
export function validateRun(raw){
 if(!raw||!Array.isArray(raw.events)||raw.events.length>STAGES.length)throw Error('Invalid reasoning events');
 let run=newRun(raw.caseId,raw.created,raw.seed);
 if(raw.id!==run.id)throw Error('Reasoning identity does not reconcile');
 for(const event of raw.events){
  const replay=recordStep(run,event,event.at),clean=replay.events.at(-1);
  // Reject unexpected keys and claimed grades, rather than trusting imported scores.
  if(Object.keys(event).sort().join('|')!==Object.keys(clean).sort().join('|')||Object.keys(clean).some(k=>event[k]!==clean[k]))throw Error('Reasoning event does not reconcile');
  run=replay;
 }
 return run;
}
export function pairResult(run,phase){
 if(!['initial','transfer'].includes(phase))throw Error('Unknown reasoning phase');
 const a=run.events.find(x=>x.stage===phase+'-answer'),r=run.events.find(x=>x.stage===phase+'-reason');
 if(!a||!r)return null;
 const eligible=!a.external&&!r.external,correct=a.choice===0,sound=r.choice===0;
 const category=!eligible?'assisted':correct&&sound?'supported':correct?'unsupported':sound?'execution':'review';
 return {eligible,correct,sound,category,confidence:a.confidence,tag:formFor(run,phase+'-reason').reasons[r.choice].tag};
}
export const OUTCOMES={
 supported:{title:'Answer and rationale align',note:'Both selections match the authored reference. This is one observation, not proof of mastery.'},
 unsupported:{title:'Answer correct, rationale differs',note:'A correct selection alone does not establish the method. Review the chosen reason and test a counterexample.'},
 execution:{title:'Rationale matches, answer differs',note:'Recheck execution or interpretation. The selections differ; the prototype cannot establish why.'},
 review:{title:'Both selections need review',note:'Compare your selected reasoning to the reference and try a fresh scenario.'},
 assisted:{title:'Outside assistance disclosed',note:'This pair is retained as practice, excluded from independent reasoning summaries.'}
};
export function caseReport(run){
 const initial=pairResult(run,'initial'),transfer=pairResult(run,'transfer');
 return {initial,transfer,complete:nextStage(run)===null,matched:!!initial?.eligible&&!!transfer?.eligible,
  improved:initial?.eligible&&transfer?.eligible?initial.category!=='supported'&&transfer.category==='supported':null};
}
export function summariseRuns(runs){
 const seen=new Set(),first=[];
 for(const run of [...runs].sort((a,b)=>a.created-b.created)){
  if(!seen.has(run.caseId)){seen.add(run.caseId);first.push(run)}
 }
 return DOMAINS.map(d=>{
  const all=runs.filter(r=>caseById(r.caseId)?.domain===d.id),eligible=first.filter(r=>caseById(r.caseId)?.domain===d.id&&caseReport(r).matched);
  return {domain:d.id,attempts:all.length,firstMatched:eligible.length,initialAligned:eligible.filter(r=>caseReport(r).initial.category==='supported').length,transferAligned:eligible.filter(r=>caseReport(r).transfer.category==='supported').length};
 });
}
export function reasonEvidence(runs,now=Date.now()){
 if(!isTime(now))throw Error('Invalid export time');
 const clean=validateReasonEvidence({schema:REASON_SCHEMA,runs,exportedAt:now});
 return {schema:REASON_SCHEMA,exportedAt:now,runs:clean};
}
export function validateReasonEvidence(doc){
 if(doc?.schema!==REASON_SCHEMA||!isTime(doc.exportedAt)||!Array.isArray(doc.runs)||doc.runs.length>100)throw Error('Unsupported reasoning evidence');
 const ids=new Set();
 return doc.runs.map(raw=>{const run=validateRun(raw);if(ids.has(run.id))throw Error('Duplicate reasoning session');ids.add(run.id);if((run.events.at(-1)?.at??run.created)>doc.exportedAt)throw Error('Evidence date precedes session');return run;});
}
export function loadReasonRuns(storage,now=Date.now()){
 try{const raw=storage.getItem(REASON_STORE);if(!raw)return [];return validateReasonEvidence(JSON.parse(raw));}catch{return []}
}
export function saveReasonRuns(storage,runs,now=Date.now()){
 try{storage.setItem(REASON_STORE,JSON.stringify(reasonEvidence(runs,now)));return true}catch{return false}
}
// Explicit transfer recommendation is an observed outcome only.
export function nextPractice(run){
 const {initial,transfer}=caseReport(run);
 if(!transfer)return 'Complete the distinct transfer form before interpreting the pair.';
 if(!initial?.eligible||!transfer.eligible)return 'Try a new case without outside assistance for an independent comparison, if permitted.';
 if(transfer.category==='supported')return 'Apply the concept to another unfamiliar task. Repeating this case may reflect remembered answers.';
 return 'Revisit the counterexample and explain the rule in your own words, then practise a different example.';
}
