const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
global.localStorage=new Storage();global.sessionStorage=new Storage();
const events={},app={innerHTML:''},timers=[];let modal=null;
class Element{
 constructor(){this.className='';this.innerHTML='';this.handlers={};this.isConnected=true}
 querySelector(){return {focus(){}}}querySelectorAll(){return []}
 addEventListener(k,f){this.handlers[k]=f}remove(){this.isConnected=false;if(modal===this)modal=null}focus(){}
}
global.document={activeElement:new Element(),documentElement:{scrollHeight:1000},createElement:()=>new Element(),
 body:{append:x=>{if(x.className==='modal-backdrop')modal=x}},
 querySelector:s=>s==='#app'?app:s==='.modal-backdrop'?modal:null,
 querySelectorAll:s=>s==='.modal-backdrop'&&modal?[modal]:[],addEventListener:(k,f)=>events[k]=f};
global.location={origin:'http://localhost:8000',pathname:'/',search:'',hash:''};
global.window={scrollTo(){},addEventListener(){}};
global.history={pushState:(a,b,url)=>{const u=new URL(url,location.origin);Object.assign(location,{pathname:u.pathname,hash:u.hash,search:u.search})}};
global.matchMedia=()=>({matches:true});global.setTimeout=f=>{timers.push(f);return 1};global.setInterval=()=>1;global.clearInterval=()=>{};
global.FormData=class{constructor(form){this.data=form.data}get(k){return this.data[k]??null}entries(){return Object.entries(this.data)[Symbol.iterator]()}};
function click(selector,dataset={}){const el={dataset,closest:s=>s===selector?el:null};events.click({target:el,preventDefault(){}})}
async function submit(kind,data,mode,target){const form={dataset:{form:kind,mode,target},data,matches:s=>s==='form[data-form]',querySelector:()=>({disabled:false})};await events.submit({target:form,preventDefault(){}})}
(async()=>{const root=process.argv[2]||path.resolve(__dirname,'..'),load=f=>import(pathToFileURL(path.join(root,'src',f)).href);await load('app.js');const accounts=await load('accounts.js');while(!app.innerHTML)await new Promise(r=>setImmediate(r));
assert(timers.length);timers.shift()();assert(modal?.innerHTML.includes('Learning Spotlight'));console.log('PASS automatic learning popup');
click('[data-close]');assert.equal(modal,null);click('[data-spotlight]');assert(modal?.innerHTML.includes('Open Co-Pair'));console.log('PASS manual learning popup');
click('[data-auth-switch]',{authSwitch:'signup'});assert(modal?.innerHTML.includes('Create account'));click('[data-auth-switch]',{authSwitch:'login'});assert(modal?.innerHTML.includes('account-auth'));console.log('PASS login and signup dialogs');
click('[data-close]');const teacher=accounts.directory().find(u=>u.email==='areeba@learnxchange.demo');click('[data-connect]',{connect:teacher.id});assert(modal?.innerHTML.includes('Log in to LearnXchange'));
await submit('account-auth',{email:'team@learnxchange.demo',password:'LearnXchange2026!'},'login');assert(modal?.innerHTML.includes('Connect with Areeba Khan'));assert(accounts.current());console.log('PASS sign in and continued connection dialog');
await submit('connect',{skill:'Excel',message:'Saturday'},null,teacher.id);assert.equal(accounts.requests()[0].status,'pending');assert.equal(modal,null);assert(app.innerHTML.includes('Connection requests'));console.log('PASS connection submission');
click('[data-settings]');assert(modal?.innerHTML.includes('Save profile'));click('[data-close]');click('[data-logout]');assert.equal(accounts.current(),null);console.log('PASS settings and logout');
click('[data-book]',{book:'Excel Foundations'});assert(location.hash.includes('/co-pair?skill='));assert(app.innerHTML.includes('Partners for Excel Foundations'));console.log('PASS skill booking navigation');
click('[data-book]',{book:'Live Weekend Skill Bootcamp'});assert(modal?.innerHTML.includes('Ask about a campus service'));assert(modal.innerHTML.includes('data-form="service"'));console.log('PASS workshop inquiry dialog');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
