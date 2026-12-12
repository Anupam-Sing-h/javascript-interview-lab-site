import {key,empty,parseProgress,record} from './progress.js';

const $=(id)=>document.getElementById(id);
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const link=(text,id)=>{const el=node('a',text,'btn');el.href='#'+id;return el;};
const action=(text,fn)=>{const el=node('button',text);el.type='button';el.addEventListener('click',fn);return el;};
const main=$('lesson'), notice=$('notice');
let data=[], lessons=[], state=empty();
try {const raw=localStorage.getItem(key);if(raw)state=parseProgress(JSON.parse(raw));}catch{notice.textContent='Saved progress could not be read. You can still study or import a backup.';}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{notice.textContent='Browser storage unavailable. Export progress before you close this tab.';}}
function award(id,type){state=record(state,id,type);save();updateMap();}
function current(){return location.hash.slice(1);}
function updateMap(){
 const ids=new Set(lessons.map(l=>l.id));
 const done=state.completed.filter(id=>ids.has(id)).length;
 $('meter').max=Math.max(1,lessons.length);$('meter').value=done;
 $('progress-label').textContent=done+' / '+lessons.length+' lessons complete';
 const nav=$('modules'), old=[...nav.querySelectorAll('details[open]')].map(x=>x.dataset.module);
 nav.replaceChildren(link('Start here','start'),document.createTextNode(' '),link('Review misses','review'));
 for(const m of data){
  const group=node('details');group.dataset.module=m.id;
  group.open=old.includes(m.id)||m.lessons.some(l=>l.id===current());
  group.append(node('summary',m.title+' · '+m.lessons.filter(l=>state.completed.includes(l.id)).length+'/'+m.lessons.length));
  const ul=node('ul');
  for(const l of m.lessons){const a=link((state.completed.includes(l.id)?'✓ ':'')+l.title,l.id);a.className='';if(current()===l.id)a.setAttribute('aria-current','page');const li=node('li');li.append(a);ul.append(li);}
  group.append(ul);nav.append(group);
 }
}
function quiz(l){
 const form=node('form',undefined,'panel');const field=node('fieldset');field.append(node('legend',l.prompt));
 l.choices.forEach((choice,i)=>{const label=node('label',undefined,'choice'), radio=node('input');radio.type='radio';radio.name='choice';radio.value=String(i);radio.required=true;label.append(radio,node('span',choice));field.append(label);});
 const check=node('button','Check answer');check.type='submit';const result=node('p');result.setAttribute('role','status');form.append(field,check,result);
 form.addEventListener('submit',ev=>{ev.preventDefault();const answer=Number(new FormData(form).get('choice'));const yes=answer===l.answer;result.textContent=yes?'Correct. '+l.feedback:'Not yet. Trace each line, then try again.';if(lessons.some(x=>x.id===l.id))award(l.id,yes?'correct':'miss');});return form;
}
const diagnostic=[
 {prompt:'What does the browser give you from the value of a normal text input?',choices:['A string','Always a number','A promise'],answer:0,feedback:'Start with Foundations if parsing or coercion is unclear.'},
 {prompt:'Once synchronous code ends, which generally runs first in a browser: an already queued promise reaction or a zero-delay timer?',choices:['Timer','Promise reaction','They must run together'],answer:1,feedback:'The browser drains microtasks before the next task. Start Async if this surprised you.'},
 {prompt:'Which structure is a good starting point for checking whether a value was seen before?',choices:['An always-sorted array','A nested for loop','A Set'],answer:2,feedback:'A Set represents membership directly. Practice DSA for complexity tradeoffs.'}
];
function start(){
 main.append(node('div','START HERE','tag'),node('h2','Find your starting point'),node('p','Predict the output, check your reasoning, then build something small. Use this three-question diagnostic to find the first gap; there is no penalty for skipping ahead.'));
 const resume=lessons.find(l=>l.id===state.last)||lessons.find(l=>!state.completed.includes(l.id))||lessons[0];
 if(resume) main.append(link('Resume: '+resume.title,resume.id));
 for(const q of diagnostic)main.append(quiz(q));
 main.append(node('h3','How to use the lab'),node('p','Read the goal, make a prediction, then run the shown example in its stated environment. Try the drill without the solution. Mark it complete when you can explain your answer and handle a boundary case.'));
}
function review(){
 const missed=lessons.filter(l=>state.misses.includes(l.id));
 main.append(node('div','PRACTICE','tag'),node('h2','Review missed checks'),node('p',missed.length?'Try again without looking at the answer. A correct attempt removes a lesson from this list.':'No outstanding misses in this browser.'));
 for(const l of missed){let row=node('p');row.append(link(l.title,l.id));main.append(row);}
}
function stepper(){
 const pane=node('section',undefined,'panel'), out=node('p'), labels=['Run start (sync)','Queue timer task','Queue promise reaction','Run end (sync)','Drain microtasks: promise','Next task: timer'];
 out.setAttribute('role','status');let step=0;
 const next=action('Step event loop',()=>{out.textContent=labels[step]+' · '+(step+1)+'/'+labels.length;step++;next.disabled=step===labels.length;});
 pane.append(node('h3','Event loop stepper'),node('p','Simulate a browser task containing console logs, a zero-delay timer, and an already-resolved promise.'),out,next,document.createTextNode(' '),action('Replay',()=>{step=0;out.textContent='Ready to trace again.';next.disabled=false;}));return pane;
}
function lesson(l){
 const idx=lessons.indexOf(l);
 state={...state,last:l.id};save();
 main.append(node('div',l.module.title+' / '+(idx+1)+' of '+lessons.length,'tag'),node('h2',l.title),node('p',l.goal,'goal'));
 for(const p of l.explain)main.append(node('p',p));
 main.append(node('h3','Predict the result'),node('pre',l.code),quiz(l));
 if(l.module.id==='03-async'&&(/event.loop|microtask/i.test(l.title)))main.append(stepper());
 const solution=node('details');solution.append(node('summary','Reveal worked solution'),node('pre',l.solution));
 main.append(node('h3','Try it yourself'),node('p',l.drill),solution);
 const buttons=node('div',undefined,'buttons');
 if(idx)buttons.append(link('← Previous',lessons[idx-1].id));
 const toggle=action(state.completed.includes(l.id)?'Completed ✓':'Mark lesson complete',()=>{const was=state.completed.includes(l.id);award(l.id,was?'undo':'complete');toggle.textContent=was?'Mark lesson complete':'Completed ✓';toggle.setAttribute('aria-pressed',String(!was));});
 toggle.setAttribute('aria-pressed',String(state.completed.includes(l.id)));buttons.append(toggle);
 if(idx+1<lessons.length)buttons.append(link('Next lesson →',lessons[idx+1].id));
 else buttons.append(link('Review missed checks','review'));
 main.append(buttons);
}
function render(focus=false){
 const id=current();if(id==='lesson'){main.focus();return;}
 updateMap();main.replaceChildren();
 if(id==='review')review();
 else{const l=lessons.find(l=>l.id===id);if(l)lesson(l);else start();}
 if(focus){main.focus();main.scrollIntoView({block:'start'});}
}
$('export').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
 const a=node('a');a.href=url;a.download='js-interview-lab-progress.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('import').addEventListener('change',async ev=>{
 const f=ev.target.files[0];if(!f)return;
 try{if(f.size>250000)throw Error('File is too large');const v=parseProgress(JSON.parse(await f.text()));
  state={...state,completed:[...new Set([...state.completed,...v.completed])],misses:[...new Set([...state.misses,...v.misses])],last:state.last??v.last};
  save();render();notice.textContent='Progress imported and combined with this browser.';
 }catch{notice.textContent='Import failed. Select a valid JavaScript Interview Lab progress JSON file.';}finally{ev.target.value='';}
});
try{
 const res=await fetch('./course.json');if(!res.ok)throw Error('Course data unavailable');data=await res.json();
 lessons=data.flatMap(m=>m.lessons.map(l=>({...l,module:m})));render();window.addEventListener('hashchange',()=>render(true));
}catch{main.replaceChildren(node('h2','Could not load course'),node('p','Run npm start and open the localhost URL printed by the server. Do not open index.html directly from disk.'));}
