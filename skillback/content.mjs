// All tasks are original, authored examples. They are not live AI outputs.
export const DOMAINS = [
 {id:'number',name:'Quantitative reasoning',short:'Numeracy',icon:'01',color:'#67e8f9',description:'Percentages, ratios and comparison without outsourcing the calculation.'},
 {id:'logic',name:'Logical reasoning',short:'Logic',icon:'02',color:'#a78bfa',description:'Follow constraints and distinguish necessary from possible conclusions.'},
 {id:'reading',name:'Reading comprehension',short:'Reading',icon:'03',color:'#6ee7b7',description:'Extract precise conclusions without AI summaries.'},
 {id:'critical',name:'Critical thinking',short:'Evidence',icon:'04',color:'#fbbf24',description:'Separate evidence from claims and test alternative explanations.'},
 {id:'planning',name:'Problem decomposition',short:'Planning',icon:'05',color:'#f472b6',description:'Break tasks into steps and reason about dependencies.'},
 {id:'decision',name:'Decision-making',short:'Judgment',icon:'06',color:'#93c5fd',description:'Compare options with explicit priorities and constraints.'}
];
export const PHASES=['baseline','assisted','transfer','delayed','recovery'];
const item=(question,answer,wrong,why,hints)=>({question,answer,choices:[answer,...wrong],why,hints});
const money=(p,d,t)=>{
 const a=p*(100-d)/100, b=a*(100+t)/100;
 return item(`A product costs ₹${p}. It receives a ${d}% discount, then ${t}% tax on the discounted price. What is the final price?`,`₹${b}`,[`₹${p*(100-d+t)/100}`,`₹${a}`,`₹${p*(100+t)/100}`],`Discounted price = ₹${a}; tax is calculated on that amount. Final = ₹${b}.`,['Which amount is taxable?','Apply each percentage to its own base.','Calculate the discounted amount, then multiply it by the tax multiplier.']);
};
const rate=(a,b,c,d)=>item(`Option A completes ${a} pages in ${b} minutes. Option B completes ${c} pages in ${d} minutes. Which has the higher rate?`,a*d>c*b?'Option A':'Option B',['Both equal','Cannot tell',a*d>c*b?'Option B':'Option A'],`A = ${a/b} pages/min; B = ${c/d} pages/min. Compare rates rather than total pages.`,['Compare like units.','Divide each page count by its time.','Use pages per minute for both options.']);
const implication=(subject,yes,no)=>item(`Rule: Every ${subject} with ${yes} has ${no}. A particular ${subject} has ${no}. Which conclusion follows necessarily?`,'It may or may not have '+yes,['It definitely has '+yes,'It definitely lacks '+yes,'The rule is false'],`The rule gives a sufficient condition for ${no}, not a necessary one. It does not establish the reverse implication.`,['Which direction does the rule go?','If A implies B, does B always imply A?','A different cause might also produce the observed result.']);
const order=(a,b,c,d)=>item(`${a} must finish before ${b}. ${c} must finish after ${b}. ${d} is independent. Which ordering is valid?`,`${d} → ${a} → ${b} → ${c}`,[`${b} → ${a} → ${c} → ${d}`,`${a} → ${c} → ${b} → ${d}`,`${c} → ${b} → ${a} → ${d}`],`The dependency chain is ${a} → ${b} → ${c}; ${d} can appear anywhere.`,['Draw the prerequisite arrows.','Find the beginning and end of the fixed chain.','Ignore the independent task until the chain is correct.']);
const notice=(place,day,group,other)=>item(`Notice: ${place} will close on ${day} for ${group} only. ${other} continue as usual. Which statement is supported?`,`${group} are affected on ${day}`,[`Everyone is affected on ${day}`,`${other} are affected on ${day}`,'Closure continues indefinitely'],`The notice specifies one date and one group, with an explicit exception. Do not expand its scope.`,['Find the exact date and affected group.','Pay attention to the word “only”.','Do not infer a longer closure than stated.']);
const compareText=(name,a,b)=>item(`Report: ${name} improved on ${a}, but the result for ${b} remains unknown because it was not measured. Which summary is accurate?`,`Improvement on ${a}; no result for ${b}`,[`Both ${a} and ${b} improved`,`${b} declined`,'The report proves everything improved'],`An unmeasured outcome cannot be inferred from a measured one.`,['Separate measured from unmeasured outcomes.','Unknown does not mean negative or positive.','Use only claims supported by the report.']);
const causality=(x,y,z)=>item(`A survey finds students who ${x} also tend to ${y}. They also often ${z}. What can be concluded?`,'An association exists; causation is not established',['The first behaviour definitely causes the outcome','The outcome definitely causes the first behaviour','The association must be fabricated'],`The survey is observational. The third factor could confound the relationship, and other explanations remain possible.`,['Was anything randomly assigned?','Consider the third factor.','Distinguish association from causal evidence.']);
const evidence=(claim,good,d1,d2,d3)=>item(`An AI-style answer claims: “${claim}.” Which evidence would most directly evaluate that claim?`,good,[d1,d2,d3],`The best test measures the exact claimed relationship using relevant comparison data rather than popularity or unrelated observations.`,['Identify the exact claim.','Which evidence directly measures the disputed outcome?','Prefer a comparable measurement to testimonials or popularity.']);
const dependency=(goal,a,b,c)=>item(`To ${goal}, you must ${a} before ${b}, and ${b} before ${c}. What should you do first?`,a,[b,c,'Start all three at once'],`The prerequisites require ${a} first, then ${b}, then ${c}.`,['List the prerequisites.','What would be blocked without an earlier step?','Choose the earliest dependency, not the most visible task.']);
const debug=(problem,first,d1,d2,d3)=>item(`You encounter this problem: ${problem}. Which initial step best narrows the cause before asking AI to fix it?`,first,[d1,d2,d3],`Gather targeted evidence and establish a reproducible problem before changing the solution.`,['What evidence is missing?','Try to isolate one variable.','Choose a reversible diagnostic step before a sweeping change.']);
const budget=(label,budget,a,ac,b,bc,c,cc)=>item(`You need ${label} under a strict budget of ₹${budget}. Option A: ${a}, ₹${ac}. Option B: ${b}, ₹${bc}. Option C: ${c}, ₹${cc}. You need the highest capacity that fits the budget. Which option?`,'Option B',['Option A','Option C','Ignore the budget'],`Option C exceeds the budget. Among feasible options, B has the higher capacity.`,['Eliminate infeasible options first.','Compare capacity only among options within budget.','Higher capacity is not useful if it violates the constraint.']);
const tradeoff=(task,goal,good,d1,d2,d3)=>item(`Your assignment is ${task}. The learning objective is ${goal}. Which AI-use choice best preserves that objective (assuming course rules allow it)?`,good,[d1,d2,d3],`Retain the intellectual work that the learning objective requires; use assistance for critique or a peripheral task when permitted.`,['Which skill is being assessed?','Would delegating that step replace practising the skill?','Choose assistance that supports rather than performs that skill.']);
const build=(id,domain,variants)=>({id,domain,variants});
export const FAMILIES=[
 build('discount','number',[[1000,20,10],[2000,15,10],[1500,10,20],[2500,20,10],[3000,25,20]].map(x=>money(...x))),
 build('rate','number',[[12,3,15,5],[20,5,24,4],[18,6,20,5],[30,5,28,7],[21,7,20,4]].map(x=>rate(...x))),
 build('conditional','logic',[
 ['device','a certified charger','a safety label'],['document','a signed approval','a reference code'],['member','premium status','access'],['course','a completed prerequisite','enrolment permission'],['file','a valid signature','a green marker']].map(x=>implication(...x))),
 build('sequence','logic',[
 ['Sketch','Review','Publish','Archive'],['Collect','Clean','Analyse','Label'],['Design','Build','Test','Document'],['Draft','Approve','Send','Sort'],['Read','Annotate','Summarise','File']].map(x=>order(...x))),
 build('scope','reading',[
 ['Library','Tuesday','new members','existing members'],['Lab','Friday','first-year trainees','senior trainees'],['Workshop','Monday','remote participants','local participants'],['Studio','Thursday','beginner groups','advanced groups'],['Museum','Wednesday','school tours','individual visitors']].map(x=>notice(...x))),
 build('limits','reading',[
 ['Trial A','accuracy','long-term retention'],['Class B','attendance','exam results'],['Survey C','satisfaction','actual performance'],['Pilot D','completion speed','understanding'],['Experiment E','recall','creativity']].map(x=>compareText(...x))),
 build('cause','critical',[
 ['take notes','score higher','study more hours'],['use practice apps','finish faster','have more prior experience'],['attend workshops','report confidence','receive extra mentoring'],['read daily','answer more questions','have more free time'],['use flashcards','remember more','revise more frequently']].map(x=>causality(...x))),
 build('evidence','critical',[
 ['A new study app improves independent recall','A matched no-app comparison on delayed unaided recall','Number of downloads','Five positive testimonials','The logo design'],
 ['A tutor improves reading accuracy','Comparable independent reading tests before and after against a control','Tutor response length','Follower count','Number of languages'],
 ['A planner makes learners finish earlier','Comparable task completion times with and without the planner','Colour preferences','Number of tabs','The app store rating'],
 ['A tool improves reasoning','A blind-scored reasoning assessment on unfamiliar problems with a comparison group','AI reply speed','Total prompts','A testimonial from its developer'],
 ['A course increases retention','Comparable delayed recall tests with a control group','Course enrolment','Video duration','Marketing spend']].map(x=>evidence(...x))),
 build('steps','planning',[
 ['prepare a survey report','collect responses','clean the data','create charts'],['publish a website','write content','test the pages','release the site'],['run an experiment','define outcome','collect observations','analyse results'],['plan a meeting','confirm availability','book the room','send the invitation'],['draft a budget','list costs','check totals','approve the plan']].map(x=>dependency(...x))),
 build('diagnostic','planning',[
 ['A chart suddenly shows zeros','Check the raw input rows and reproduce the issue','Rewrite the whole dashboard','Delete all records','Ask for a full redesign'],
 ['A form fails only on mobile','Reproduce at a narrow viewport and inspect the failing field','Replace all text','Delete validation','Buy a new server'],
 ['A report has unexpected duplicates','Inspect the identifier and join keys in a small sample','Remove all rows','Change the report title','Reinstall everything'],
 ['A spreadsheet total changed','Compare the formula range with a known small calculation','Hide the row','Round every number','Replace all formulas at random'],
 ['A search feature misses one result','Reproduce with a minimal known input and inspect matching rules','Remove search entirely','Rename every item','Ask AI for a full rewrite']].map(x=>debug(...x))),
 build('constraint','decision',[
 ['a data plan',500,'2 GB',300,'5 GB',450,'10 GB',700],['a storage device',800,'16 GB',400,'32 GB',700,'64 GB',1100],['a transit pass',500,'4 rides',200,'8 rides',400,'12 rides',600],['a course pack',1000,'2 modules',400,'5 modules',900,'8 modules',1300],['a print pack',400,'50 pages',150,'100 pages',300,'200 pages',500]].map(x=>budget(...x))),
 build('delegation','decision',[
 ['an essay','build your own argument','Draft your argument, then ask for critique','Ask AI to write the entire essay','Copy an AI argument without review','Avoid reading the prompt'],
 ['a programming exercise','debug your code independently','Reproduce the bug, form a hypothesis, then request a hint','Paste code and request a full rewrite','Copy an untested patch','Skip testing'],
 ['a maths worksheet','learn the method','Attempt the method, request a conceptual hint if stuck','Copy all final answers','Ask AI to submit it','Guess without checking'],
 ['an article summary','identify the main claim yourself','Read and draft a summary, then compare with AI feedback','Use only an AI summary','Copy the first paragraph','Ignore the article'],
 ['a data analysis task','interpret the results','Inspect data and make an interpretation before AI critique','Ask AI to invent conclusions','Copy AI output without checking','Delete conflicting data']].map(x=>tradeoff(...x)))
];
export function familyById(id){return FAMILIES.find(f=>f.id===id)}
export function domainById(id){return DOMAINS.find(d=>d.id===id)}
export function choicesFor(item,seed=0){
 // Stable, deterministic variation of answer position.
 const arr=[...item.choices]; let n=(seed>>>0)||1;
 for(let i=arr.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr;
}
