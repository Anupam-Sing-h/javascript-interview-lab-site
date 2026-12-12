import {key,empty,parseProgress,record} from './progress.js?v=64e6caec6fd32241';

const $=(id)=>document.getElementById(id);
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const link=(text,id)=>{const el=node('a',text,'btn');el.href='#'+id;return el;};
const action=(text,fn)=>{const el=node('button',text);el.type='button';el.addEventListener('click',fn);return el;};
function codeBlock(code){
 const wrap=node('div',undefined,'code-sample'), pre=node('pre');pre.append(node('code',code));pre.tabIndex=0;pre.setAttribute('aria-label','Code sample');
 const note=node('span',undefined,'copy-note');note.setAttribute('role','status');
 const copy=action('Copy code',async()=>{try{await navigator.clipboard.writeText(code);note.textContent='Copied';}catch{const sel=window.getSelection();if(sel){const range=document.createRange();range.selectNodeContents(pre);sel.removeAllRanges();sel.addRange(range);}note.textContent='Copy from the selected code';}});
 wrap.append(pre,copy,note);return wrap;
}
const main=$('lesson'), notice=$('notice');
const courseMap=$('map');
const compact=matchMedia('(max-width: 730px)');
courseMap.open=!compact.matches;
let data=[], lessons=[], state=empty();
const optionalPaths=new Set(['05-node','10-toolkit']);
const isOptional=l=>optionalPaths.has(l.module.id);
const pathFor=l=>lessons.filter(item=>isOptional(l)?item.module.id===l.module.id:!isOptional(item));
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
  group.append(node('summary',m.title+(optionalPaths.has(m.id)?' (optional path)':'')+' · '+m.lessons.filter(l=>state.completed.includes(l.id)).length+'/'+m.lessons.length));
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
 main.append(node('div','START HERE','tag'),node('h2','Learn JavaScript for frontend interviews'),node('p','Start with how JavaScript works, then use it to build and debug a browser feature. Practise explaining your reasoning as well as writing the code.'));
 const resume=lessons.find(l=>l.id===state.last)||lessons.find(l=>!isOptional(l)&&!state.completed.includes(l.id))||lessons[0];
 if(resume) main.append(link((state.last?'Resume: ':'Start: ')+resume.title,resume.id));
 main.append(node('h3','Your frontend path'),node('p','New to JavaScript? Follow the steps in order. Already know the basics? Pick the first step you cannot yet explain or implement without hints.'));
 const route=node('ol',undefined,'study-route');
 for(const [title,detail,ids] of [
  ['1–2 · Learn the language','Read a short program, then explain what each variable and function does.', ['01-foundations','02-language']],
  ['3–4 · Build for the browser','Understand async work, DOM events, and UI loading and error states.', ['03-async','04-browser']],
  ['6 · Apply it in React and TypeScript','Practise state, forms, effects and types. Module 5 is useful for API and tooling work, but is not required first.', ['06-react-typescript','05-node']],
  ['7–8 · Practise the interviews','Do the first DSA patterns alongside React, then alternate timed coding, machine coding and verbal explanations. Use the optional toolkit for specific JavaScript follow-ups.', ['07-dsa','08-interviews','10-toolkit']],
  ['9 · Show one feature you can defend','Ship a small, tested feature and be ready to explain its tradeoffs.', ['09-capstone']]
 ]){
  const li=node('li');li.append(node('strong',title),node('p',detail));
  for(const id of ids){const m=data.find(x=>x.id===id);if(m)li.append(link(m.title,m.lessons[0].id));}
  route.append(li);
 }
 main.append(route);
 const check=node('details',undefined,'panel');check.append(node('summary','Try the three-question warm-up'));
 for(const q of diagnostic)check.append(quiz(q));
 main.append(check,node('h3','How to study one lesson'),node('p','Read the theory first. Re-type the worked example and change one input. Then make your own prediction, finish the drill without the solution, and use the readiness check to decide whether to move on.'));
 const more=node('details',undefined,'panel');more.append(node('summary','References and extra interview questions'));
 const reading=node('ul');
 for(const [name,url] of [
  ['MDN JavaScript Guide','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'],
  ['roadmap.sh coverage map','https://roadmap.sh/javascript'],
  ['W3Schools syntax refresher','https://www.w3schools.com/js/'],
  ['GeeksforGeeks alternate roadmap','https://www.geeksforgeeks.org/blogs/master-javascript-from-beginner-to-advanced/'],
  ['InterviewBit question bank','https://www.interviewbit.com/javascript-interview-questions/'],
  ['Official React tutorial','https://react.dev/learn'],
  ['Official TypeScript Handbook','https://www.typescriptlang.org/docs/handbook/intro.html']
 ]){const row=node('li'),a=node('a',name);a.href=url;row.append(a);reading.append(row);}
 more.append(reading);main.append(more);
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
 const path=pathFor(l);const idx=path.indexOf(l);
 state={...state,last:l.id};save();
 main.append(node('div',l.module.title+' / '+(idx+1)+' of '+path.length+(isOptional(l)?' in the optional path':' in the frontend path'),'tag'),node('h2',l.title),node('p',l.goal,'goal'));
 const steps=node('nav',undefined,'lesson-steps');steps.setAttribute('aria-label','Sections in this lesson');
 const go=(label,id)=>steps.append(action(label,()=>{const h=$(id);h.focus({preventScroll:true});h.scrollIntoView({block:'start'});}));
 const heading=(id,label)=>{const h=node('h3',label,'section-heading');h.id=id;h.tabIndex=-1;return h;};
 go('Theory','lesson-theory');go('Practice','lesson-practice');go('Readiness','lesson-ready');main.append(steps);
 main.append(heading('lesson-theory','Learn the idea'));
 for(const p of l.explain)main.append(node('p',p));
 for(const s of l.guide??[]){
  const section=node('section',undefined,'theory-section');
  section.append(node('h4',s.title));for(const p of s.body)section.append(node('p',p));
  if(s.code) section.append(codeBlock(s.code));
  if(s.result) section.append(node('p',s.result,'worked-result'));
  main.append(section);
 }
 main.append(heading('lesson-practice','Predict the result'),node('p','Answer before you run the example.'),codeBlock(l.code),quiz(l));
 if(l.module.id==='03-async'&&(/event.loop|microtask/i.test(l.title)))main.append(stepper());
 const solution=node('details');solution.append(node('summary','Reveal worked solution'),codeBlock(l.solution));
 main.append(node('h3','Try it yourself'),node('p',l.drill),solution);
 main.append(heading('lesson-ready','Ready to move on?'),node('p',l.checkpoint??'Explain your solution in your own words and check at least one edge case.'));
 const buttons=node('div',undefined,'buttons');
 if(idx)buttons.append(link('← Previous',path[idx-1].id));
 const toggle=action(state.completed.includes(l.id)?'Completed ✓':'Mark lesson complete',()=>{const was=state.completed.includes(l.id);award(l.id,was?'undo':'complete');toggle.textContent=was?'Mark lesson complete':'Completed ✓';toggle.setAttribute('aria-pressed',String(!was));});
 toggle.setAttribute('aria-pressed',String(state.completed.includes(l.id)));buttons.append(toggle);
 if(idx+1<path.length)buttons.append(link('Next lesson →',path[idx+1].id));
 else if(isOptional(l)) buttons.append(link('Return to the frontend path','start'));
 else buttons.append(link('Review missed checks','review'));
 main.append(buttons);
}
function render(focus=false){
 const id=current();if(id==='lesson'){main.focus();return;}
 updateMap();main.replaceChildren();
 if(id==='review')review();
 else{const l=lessons.find(l=>l.id===id);if(l)lesson(l);else start();}
 if(focus){if(compact.matches)courseMap.open=false;main.focus({preventScroll:true});main.scrollIntoView({block:'start'});}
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
 const url=new URL('./course.json',import.meta.url);url.search=new URL(import.meta.url).search;
 const res=await fetch(url);if(!res.ok)throw Error('Course data unavailable');data=await res.json();
 lessons=data.flatMap(m=>m.lessons.map(l=>({...l,module:m})));render();window.addEventListener('hashchange',()=>render(true));
}catch{main.replaceChildren(node('h2','Could not load course'),node('p','Run npm start and open the localhost URL printed by the server. Do not open index.html directly from disk.'));}
