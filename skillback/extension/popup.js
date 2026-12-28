import {preflight} from './model.mjs';
const $=s=>document.querySelector(s);
function clear(){ $('#result').textContent='';$('#rewrite').value='';$('#rewrite').hidden=true;$('#rewrite-label').hidden=true; }
document.querySelector('#check').addEventListener('click',()=>{
 const x=preflight({prompt:$('#prompt').value,attempt:$('#attempt').value,goal:$('#goal').value,allowed:$('#allowed').checked});
 $('#result').textContent=x.title+'\n'+x.advice;
 $('#rewrite').value=x.rewrite;$('#rewrite').hidden=!x.rewrite;$('#rewrite-label').hidden=!x.rewrite;
});
for(const id of ['goal','prompt','attempt','allowed'])$('#'+id).addEventListener('input',clear);
