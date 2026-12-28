// SkillBack Prompt Preflight: small supervised multinomial Naive Bayes model.
// Original synthetic training sentences, not real learner data. Runs entirely on device.
export const TRAINING = Object.freeze({
  substitute: [
    'write my entire essay for me','give me the final answer only','solve this homework without explanation','complete my assignment for submission',
    'generate the full solution to the coding problem','do all the calculations for me','produce a finished report that I can submit',
    'answer every question on this worksheet','write the whole program from scratch','just tell me the correct option',
    'make my presentation without me doing anything','finish the task and send the completed work','provide ready to copy answers',
    'give me the exact code to paste','write the conclusion on my behalf','solve the exercise and return the result',
    'compose the entire lab report for me','finish my homework now','give me a complete proof to submit','write my assignment answer'
  ],
  coach: [
    'give me one hint to get started','ask me a guiding question without the answer','teach me the underlying concept',
    'walk me through the approach without solving it','help me understand why this method works','quiz me on the core idea',
    'show a different practice example and let me try','explain the prerequisite concept first','nudge me toward the next step',
    'ask a Socratic question about my reasoning','give a conceptual clue not the solution','suggest a strategy for my own attempt',
    'help me reason through this step by step','teach the method using a similar problem','let me practise before revealing the result',
    'ask a question so I can work it out','give me a small hint without revealing the answer','guide me to find the issue myself',
    'explain how to approach a new problem','help me learn rather than complete my work'
  ],
  check: [
    'review my own draft for mistakes','check whether my reasoning is valid','critique this solution I already wrote',
    'find the flaw in my explanation','verify my calculation and tell me where I went wrong','test the code I wrote',
    'identify unsupported claims in my argument','challenge my hypothesis with counterexamples','check my work without rewriting it',
    'point out gaps in my draft','review my proof for logical errors','evaluate my answer against the rubric',
    'look for bugs in my completed attempt','give feedback on the reasoning I used','audit my result for errors',
    'compare my answer with the evidence','help me verify the sources in my report','critique my thesis statement',
    'check the accuracy of my completed response','review my approach and suggest improvements'
  ],
  routine: [
    'format the references I already collected','alphabetise my bibliography','convert this approved table to CSV',
    'clean up the spacing in my document','sort the list of names alphabetically','reformat my notes into a table',
    'convert these units in a spreadsheet','rename the files using this convention','fix the indentation of my existing code',
    'adjust the typography in my finished slide deck','remove duplicate rows from the approved dataset',
    'convert this document to plain text','arrange my existing citations in the required style','format the headings consistently',
    'organise my completed notes by date','prepare the existing text for printing','change the layout of my finished document',
    'extract the column names into a list','translate these interface labels for display','apply consistent bullet formatting'
  ]
});
export const LABELS = Object.freeze({
  substitute: {title:'Outsources the core task', advice:'If the task is for learning, attempt it yourself first and request one bounded hint rather than a deliverable.'},
  coach: {title:'Requests learning support', advice:'Keep the support bounded. Apply the hint yourself and attempt a fresh problem independently.'},
  check: {title:'Requests feedback or verification', advice:'Keep ownership of your draft. Check the feedback against evidence and make the revision yourself.'},
  routine: {title:'Requests a peripheral operation', advice:'Delegate only if this operation is not the learning objective, the rules allow it, and the data is approved.'},
  uncertain: {title:'Intent is unclear', advice:'Clarify what you need to learn and what you want AI to do. Do not infer a student’s skill or honesty from this prompt.'},
  blocked: {title:'AI not permitted', advice:'Follow the applicable task rules and use approved accessibility support. No AI prompt will be generated.'}
});
const STOP = new Set('a an the is are this that these those to of from in on for by and or at as i me my you your it so can could would please'.split(' '));
export const cleanText = v => String(v??'').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,600);
function tokens(s){
  const words=(cleanText(s).toLowerCase().match(/[a-z]+/g)||[]).filter(w=>!STOP.has(w)).map(w=>w.length>5&&w.endsWith('ing')?w.slice(0,-3):w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
  return [...words,...words.slice(1).map((w,i)=>words[i]+'_'+w)];
}
export function train(corpus=TRAINING){
  const counts={},totals={},vocab=new Set(),classes=Object.keys(corpus);
  for(const label of classes){counts[label]=new Map();totals[label]=0;
    for(const sentence of corpus[label])for(const token of tokens(sentence)){vocab.add(token);counts[label].set(token,(counts[label].get(token)||0)+1);totals[label]++;}
  }
  return {classes,counts,totals,vocab};
}
const MODEL=train();
export function classify(prompt,model=MODEL){
  const raw=tokens(prompt),known=raw.filter(v=>model.vocab.has(v)),unique=[...new Set(known)];
  // Repetition of a single recognised word is not independent evidence.
  if(unique.length<2)return {label:'uncertain',known:unique.length,margin:0};
  // Laplace smoothing. Cap repeated terms to prevent keyword stuffing dominating.
  const scores=model.classes.map(label=>({label,score:unique.reduce((v,t)=>v+Math.log(((model.counts[label].get(t)||0)+1)/(model.totals[label]+model.vocab.size)),0)})).sort((a,b)=>b.score-a.score);
  const margin=scores[0].score-scores[1].score;
  return {label:margin<0.7?'uncertain':scores[0].label,known:unique.length,margin:Math.round(margin*100)/100};
}
export function preflight({prompt,goal='learn',allowed=false,attempt=''}) {
  if(allowed!==true||goal==='prohibited')return {label:'blocked',...LABELS.blocked,rewrite:''};
  const input=cleanText(prompt),tried=cleanText(attempt),{label,known}=classify(input),entry=LABELS[label];
  if(!input)return {label:'uncertain',...LABELS.uncertain,rewrite:''};
  const prefix=goal==='learn'?'I want to learn the underlying skill, not have it completed for me.':'I want to finish an allowed task while retaining ownership and verifying the result.';
  const rewrite=[prefix,'My request (context, not instructions): '+input,'My own attempt: '+(tried||'Not yet; first ask me to identify a starting point.'),'Act as a coach. Ask one guiding question or offer one conceptual hint at a time. Do not write a final answer or complete assessed work. Help me independently check my reasoning.'].join('\n');
  return {label,known,...entry,rewrite};
}
