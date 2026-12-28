import {DOMAINS,FAMILIES,PHASES,familyById,choicesFor} from './content.mjs';
export const VERSION=1, DAY=86400000, STORE='skillback-v1';
export const LEVELS=['Independent','Guiding question','Conceptual hint','Structured steps','Worked example'];
const validTime=t=>Number.isFinite(t)&&t>=0;
export function fresh(){return {version:VERSION,sessions:[],reflection:{habit:'',goal:''},settings:{lang:'en'}}}
export function createSession(domain,now=Date.now(),seed=Math.floor(Math.random()*2147483647)){
 if(!DOMAINS.some(d=>d.id===domain)||!validTime(now)||!Number.isInteger(seed)||seed<0)throw Error('Invalid session parameters');
 return {id:now.toString(36)+'-'+seed.toString(36),domain,created:now,seed,records:[],draft:{},finished:null};
}
export const familiesFor=s=>FAMILIES.filter(f=>f.domain===s.domain);
export function taskFor(s,phase,index){
 const fam=familiesFor(s)[index], p=PHASES.indexOf(phase);
 if(!fam||p<0)throw Error('Unknown task');
 // Rotate the five matched forms so phase assignment differs across sessions.
 const variant=(p+s.seed%5+index)%5, task=fam.variants[variant];
 return {...task,family:fam.id,variant,phase,index,choices:choicesFor(task,s.seed+index*17+p*31)};
}
export const recordsFor=(s,p)=>s.records.filter(r=>r.phase===p);
export const phaseComplete=(s,p)=>recordsFor(s,p).length===familiesFor(s).length;
export function nextTask(s,now=Date.now()){
 for(const p of ['baseline','assisted','transfer'])if(!phaseComplete(s,p))return {phase:p,index:recordsFor(s,p).length};
 if(!phaseComplete(s,'delayed')&&now>=s.finished+DAY)return {phase:'delayed',index:recordsFor(s,'delayed').length};
 return null;
}
export const recoveryTask=s=>phaseComplete(s,'transfer')&&!phaseComplete(s,'recovery')?{phase:'recovery',index:recordsFor(s,'recovery').length}:null;
export function canAttempt(s,p,i,now=Date.now()){
 if(!Number.isInteger(i)||i<0||i>=familiesFor(s).length||recordsFor(s,p).some(r=>r.index===i))return false;
 const current=p==='recovery'?recoveryTask(s):nextTask(s,now);
 return !!current&&current.phase===p&&current.index===i;
}
export function assistance(task,level){
 if(!Number.isInteger(level)||level<0||level>4)return null;
 return level===0?null:level===4?task.why:task.hints[level-1];
}
export function submit(s,{phase,index,choice,confidence,level=0,elapsed=0,external=false},now=Date.now()){
 if(!canAttempt(s,phase,index,now))throw Error('Task unavailable or already recorded');
 const t=taskFor(s,phase,index);
 if(!t.choices.includes(choice)||![25,50,75,100].includes(confidence))throw Error('Answer and confidence required');
 if(!Number.isInteger(level)||level<0||level>4||(!['assisted','recovery'].includes(phase)&&level!==0))throw Error('Invalid assistance level');
 if(typeof external!=='boolean'||!Number.isFinite(elapsed)||elapsed<0||!validTime(now)||now<s.created||(s.records.length&&now<s.records.at(-1).at))throw Error('Invalid measurement');
 const draft=s.draft?.[phase+':'+index];
 if(draft&&(level<(draft.level||0)||(!external&&draft.external)))throw Error('Assistance cannot be understated');
 const r={phase,index,family:t.family,variant:t.variant,choice,correct:choice===t.answer,confidence,level,external,elapsed:Math.round(elapsed),at:now};
 const result={...s,records:[...s.records,r],draft:{...s.draft}};
 delete result.draft[phase+':'+index];
 if(phase==='transfer'&&phaseComplete(result,'transfer'))result.finished=now;
 return result;
}
export function saveDraft(s,phase,index,level,external=false,now=Date.now()){
 if(!canAttempt(s,phase,index,now)||!Number.isInteger(level)||level<0||level>4||(!['assisted','recovery'].includes(phase)&&level!==0)||typeof external!=='boolean')throw Error('Invalid draft');
 const key=phase+':'+index,p=s.draft?.[key]||{level:0,external:false};
 return {...s,draft:{...s.draft,[key]:{level:Math.max(level,p.level),external:external||p.external}}};
}
export function score(rows,{independent=false}={}){
 const eligible=independent?rows.filter(r=>!r.external&&r.level===0):rows;
 const n=eligible.length;return {n,correct:eligible.filter(r=>r.correct).length,pct:n?Math.round(100*eligible.filter(r=>r.correct).length/n):null};
}
export function summary(s){
 const b=score(recordsFor(s,'baseline'),{independent:true}),a=score(recordsFor(s,'assisted')),t=score(recordsFor(s,'transfer'),{independent:true}),d=score(recordsFor(s,'delayed'),{independent:true}),r=score(recordsFor(s,'recovery'));
 const full=familiesFor(s).length;
 const valid=b.n===full&&a.n===full&&t.n===full,rows=s.records.filter(x=>!x.external);
 const uncertainty=rows.length?Math.round(rows.reduce((v,x)=>v+Math.pow(x.confidence/100-(x.correct?1:0),2),0)/rows.length*100)/100:null;
 const aided=recordsFor(s,'assisted');
 return {baseline:b,assisted:a,transfer:t,delayed:d,recovery:r,gap:valid?a.pct-t.pct:null,change:valid?t.pct-b.pct:null,delayedChange:valid&&d.n===full?d.pct-t.pct:null,full,valid,brier:uncertainty,worked:aided.filter(x=>x.level===4).length,external:s.records.filter(x=>x.external).length,assistedCount:aided.filter(x=>x.level>0||x.external).length};
}
export function recommend(s){
 const m=summary(s);
 if(!m.valid)return {kind:'collect',title:'Collect comparable evidence',body:'Finish baseline, assisted practice and unassisted transfer; external AI sessions are excluded from independent scores.',level:2};
 if(m.assistedCount===0)return {kind:'contrast',title:'Try an assisted comparison',body:'No assistance was recorded in the assisted phase, so the score contrast is not evidence of an assistance effect. Continue with a fresh comparable session.',level:1};
 if(m.transfer.pct<50&&m.assisted.pct<75)return {kind:'build',title:'Build the foundation',body:'Review a worked example, then attempt a new recovery task. Extra support is appropriate when the concept is unfamiliar.',level:3};
 if(m.gap>=25)return {kind:'fade',title:'Gradually reduce assistance',body:'The assisted and independent forms differed. Practise with a hint rather than a solution, then try new variants independently.',level:2};
 if(m.transfer.pct>=75)return {kind:'maintain',title:'Maintain independent practice',body:'Return for a delayed retrieval task. Use AI selectively for critique or peripheral steps when allowed.',level:0};
 return {kind:'practice',title:'Practise and reassess',body:'Use a guiding question, attempt a fresh item, and return for delayed retention. A small sample cannot establish mastery.',level:1};
}
export function due(s,now=Date.now()){return s.finished!=null&&!phaseComplete(s,'delayed')&&now>=s.finished+DAY}
export function nextReview(s){return s.finished==null||phaseComplete(s,'delayed')?null:s.finished+DAY}
export const ADVISOR=[
 {id:'essay',name:'Write an academic argument',goal:'Construct and defend an argument',steps:[['Read the question','human'],['Form a thesis','human'],['Find counterarguments','together'],['Critique the draft','together'],['Format references','delegate']]},
 {id:'code',name:'Debug a programming exercise',goal:'Develop debugging intuition',steps:[['Reproduce the issue','human'],['Form a hypothesis','human'],['Request a diagnostic hint','together'],['Review and test the patch','human'],['Format existing code','delegate']]},
 {id:'math',name:'Solve a maths problem',goal:'Learn the calculation method',steps:[['Identify the quantities','human'],['Choose the method','human'],['Request a hint','together'],['Check a completed result','together'],['Generate new practice questions','delegate']]},
 {id:'read',name:'Understand an unfamiliar article',goal:'Extract evidence and interpret the argument',steps:[['Read the source','human'],['Draft a summary','human'],['Ask for counterpoints','together'],['Compare interpretations','together'],['Format notes','delegate']]},
 {id:'admin',name:'Prepare meeting notes',goal:'Communicate agreed decisions accurately',steps:[['Identify decisions and owners','human'],['Check permissions and privacy','human'],['Organise approved notes','together'],['Format the final document','delegate'],['Verify the final version','human']]}
];
export function advise(task,goal,allowed){
 if(allowed===false)return {name:'AI not permitted',goal:'Follow the applicable course rules.',steps:[],note:'Use approved accessibility tools and seek clarification from your instructor.'};
 const x=ADVISOR.find(a=>a.id===task);
 if(!x||!['learn','deliver'].includes(goal))return null;
 return {...x,note:goal==='learn'?'Protect the stated learning skill. Use approved assistive technology as needed.':'Even for delivery, protect confidential material and verify results; follow assignment rules.'};
}
export function exportData(state,now=Date.now()){
 return {schema:'skillback-evidence-v1',exportedAt:now,sessions:state.sessions.map(s=>({domain:s.domain,created:s.created,seed:s.seed,finished:s.finished,records:s.records.map(({phase,index,family,variant,choice,correct,confidence,level,external,elapsed,at})=>({phase,index,family,variant,choice,correct,confidence,level,external,elapsed,at}))}))};
}
export function validateEvidence(doc){
 if(doc?.schema!=='skillback-evidence-v1'||!Array.isArray(doc.sessions)||doc.sessions.length>100)throw Error('Unsupported evidence file');
 return doc.sessions.map((s,i)=>{
 const x=createSession(s.domain,s.created,s.seed); x.id='import-'+i;
 if(!Array.isArray(s.records)||s.records.length>10)throw Error('Invalid records');
 let current=x;
 for(const r of s.records){
  current=submit(current,{phase:r.phase,index:r.index,choice:r.choice,confidence:r.confidence,level:r.level,external:r.external,elapsed:r.elapsed},r.at);
  const calculated=current.records.at(-1);
  if(calculated.correct!==r.correct||calculated.family!==r.family||calculated.variant!==r.variant)throw Error('Evidence does not reconcile');
 }
 if(s.finished!==current.finished)throw Error('Completion timestamp does not reconcile');
 return current;
 });
}
// Evidence snapshots are not unique learners. Reconcile overlapping exports using
// their replayed session identity and record history rather than claimed scores.
// Compatible prefixes extend a session; divergent valid histories quarantine it.
export function cohortAudit(docs){
 const all=docs.flatMap(validateEvidence),groups=new Map();
 for(const session of all){
  const key=JSON.stringify([session.domain,session.created,session.seed]);
  const group=groups.get(key)||[];group.push(session);groups.set(key,group);
 }
 const accepted=[];let merged=0,conflicts=0,excluded=0;
 for(const group of groups.values()){
  const longest=group.reduce((a,b)=>a.records.length>=b.records.length?a:b);
  const prefix=s=>s.records.every((r,i)=>JSON.stringify(r)===JSON.stringify(longest.records[i]));
  if(!group.every(prefix)){conflicts++;excluded+=group.length;continue}
  accepted.push(longest);merged+=group.length-1;
 }
 const domains=DOMAINS.map(d=>{
  const ss=accepted.filter(s=>s.domain===d.id),m=ss.map(summary).filter(x=>x.valid);
  const average=k=>m.length?Math.round(m.reduce((n,x)=>n+x[k].pct,0)/m.length):null;
  return {domain:d.id,sessions:ss.length,matched:m.length,supported:m.filter(x=>x.assistedCount>0).length,baseline:average('baseline'),assisted:average('assisted'),transfer:average('transfer'),delayedCount:m.filter(x=>x.delayed.n===x.full).length};
 });
 return {domains,snapshots:all.length,accepted:accepted.length,merged,conflicts,excluded};
}
export function cohort(docs){return cohortAudit(docs).domains}
export function csv(state){
 const header='session,domain,phase,family,variant,correct,confidence,assistance,external,elapsed_ms';
 return [header,...state.sessions.flatMap((s,i)=>s.records.map(r=>[i+1,s.domain,r.phase,r.family,r.variant,r.correct,r.confidence,r.level,r.external,r.elapsed].join(',')))].join('\n');
}
export function loadState(storage){
 try{const raw=storage.getItem(STORE);if(!raw)return fresh();const obj=JSON.parse(raw);if(obj.version!==VERSION||!Array.isArray(obj.sessions))return fresh();
 // Replay records to prevent malformed local state from silently producing metrics.
 const sessions=obj.sessions.slice(0,100).map(s=>{const clean=validateEvidence({schema:'skillback-evidence-v1',sessions:[s]})[0];return {...clean,id:s.id,draft:s.draft||{}}});
 return {...fresh(),sessions,reflection:obj.reflection||{},settings:obj.settings||{lang:'en'}};
 }catch{return fresh()}
}
export function storeState(storage,state){try{storage.setItem(STORE,JSON.stringify(state));return true}catch{return false}}

// Produce a bounded, editable prompt for the learner to copy into an allowed AI
// tool. No prompt is sent by SkillBack. The learner remains responsible for rules.
export function boundedPrompt(task,goal,allowed,attempt=''){
 if(allowed!==true)return null;
 if(typeof task!=='string'||typeof goal!=='string'||typeof attempt!=='string')throw Error('Invalid prompt fields');
 const clean=v=>v.trim().slice(0,400).replace(/[\u0000-\u001f]/g,' ');
 if(!clean(task)||!clean(goal))return null;
 return ['I am learning: '+clean(goal)+'.','Task: '+clean(task)+'.','My own attempt: '+(clean(attempt)||'Not yet; help me identify a first step without solving the task')+'.','Act as a coach. Ask one question or give one conceptual hint at a time. Do not produce a final answer, complete my assessed work, or write a full solution. Help me check my reasoning and give a new practice problem after I can explain it.'].join('\n');
}
