export const key='javascript-interview-lab-v1';
export const empty=()=>({version:1,completed:[],misses:[],last:null});
export function parseProgress(value){
 if(!value||value.version!==1||!Array.isArray(value.completed)||!Array.isArray(value.misses)||!(value.last===null||typeof value.last==='string')) throw Error('Not a JavaScript Interview Lab progress backup');
 for(const list of [value.completed,value.misses]) if(list.length>10000||list.some(x=>typeof x!=='string'||!/^[a-z0-9-]{1,100}$/.test(x))) throw Error('Invalid lesson IDs');
 return {version:1,completed:[...new Set(value.completed)],misses:[...new Set(value.misses)],last:value.last};
}
export function record(state,id,type){
 const list=type==='complete'||type==='undo'?'completed':'misses';
 const next=new Set(state[list]); if(type==='undo'||type==='correct') next.delete(id); else next.add(id);
 return {...state,[list]:[...next],last:id};
}
