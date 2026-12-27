const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
class E{constructor(){this.style={};this.children=[];this.attrs={};this.disabled=false;}replaceChildren(){this.children=[]}append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}focus(){}}
const m=new Map(),document={documentElement:{lang:"en"},getElementById(id){if(!m.has(id))m.set(id,new E());return m.get(id)},createElement(){return new E()}};
const get=id=>document.getElementById(id);
vm.runInNewContext(fs.readFileSync(require("node:path").join(__dirname,"constructed-practice.html"),"utf8").match(/<script>([\s\S]*?)<\/script>/)[1],{document});
const old=get("choices").children; old[0].onclick(); old[1].onclick(); assert.match(get("feedback").textContent,/Not quite/);
assert.equal(get("progress").attrs["aria-valuenow"],"1");
get("next").onclick();get("choices").children[1].onclick();get("next").onclick();get("choices").children[2].onclick();get("next").onclick();
assert.match(get("question").textContent,/2\/3/);assert.equal(get("choices").children.length,3);assert.match(get("choices").children[0].children[2].textContent,/Correct answer/);
get("lang").onclick();assert.match(get("choices").children[0].children[2].textContent,/सही उत्तर/);
get("reset").onclick();assert.equal(get("progress").attrs["aria-valuenow"],"0");assert.equal(get("choices").children.length,3);
console.log("PASS: immutable answers, accessible progress, review in both languages and reset (DOM stub)");
