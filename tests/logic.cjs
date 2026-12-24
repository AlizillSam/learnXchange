const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
global.localStorage=new Storage();global.sessionStorage=new Storage();
(async()=>{const root=process.argv[2]||path.resolve(__dirname,'..'),load=f=>import(pathToFileURL(path.join(root,'src',f)).href);const a=await load('accounts.js'),ui=await load('platform-ui.js'),pages=await load('pages.js');
await a.initialize();assert.equal(a.directory().length,14);console.log('PASS seeded team and mentor accounts');
assert.equal(a.current(),null);await assert.rejects(a.login('team@learnxchange.demo','badpassword'));console.log('PASS invalid login');
const learner=await a.signup({name:'Test Learner',email:'learner@example.com',offered:'Design',wanted:'Excel'},'testpass123');assert.equal(learner.balance,4);assert.equal(a.current().id,learner.id);
await assert.rejects(a.signup({name:'Duplicate',email:'learner@example.com'},'testpass123'));console.log('PASS signup and duplicate protection');
a.updateProfile({name:'Test Learner',degree:'BBA',offered:'Design',wanted:'Excel',interests:'Data'});assert.equal(a.current().degree,'BBA');console.log('PASS profile update');
assert(ui.search('Excel').some(x=>x.kind==='Skill'));assert(ui.search('Areeba').some(x=>x.kind==='Member'));assert(ui.search('no such thing').length===0);assert(ui.suggestions('Excel').includes('View all results'));console.log('PASS search and suggestions');
assert(ui.coPair(a.current()).includes('Matching interests'));const teacher=a.directory().find(x=>x.email==='areeba@learnxchange.demo');a.sendRequest(teacher.id,'Excel Dashboards','Saturday');assert.equal(a.requests()[0].status,'pending');assert.throws(()=>a.sendRequest(teacher.id,'Excel',''));console.log('PASS matching and connection request');
a.logout();assert.equal(a.current(),null);await a.login('areeba@learnxchange.demo','LearnXchange2026!');assert.equal(a.current().balance,24);const req=a.requests()[0];a.respond(req.id,'accept');a.respond(req.id,'confirm');assert.equal(a.current().balance,24);
a.logout();await a.login('learner@example.com','testpass123');a.respond(req.id,'confirm');assert.equal(a.current().balance,2);assert.equal(a.current().ledger[0].amount,'−2');assert.equal(a.requests()[0].status,'completed');assert.throws(()=>a.respond(req.id,'confirm'));console.log('PASS dual confirmation and learner debit');
a.logout();await a.login('areeba@learnxchange.demo','LearnXchange2026!');assert.equal(a.current().balance,26);assert.equal(a.current().ledger[0].amount,'+2');console.log('PASS teacher credit and history');
for(const f of ['home','skillsHub','pricing','about','contact','exchangesPage','faqPage','safety'])assert.equal(typeof pages[f](),'string');assert(ui.walletPage(null).includes('Log in'));assert(!ui.profileNav(null).includes('credits'));assert(ui.accountPage(a.current()).includes('Connection requests'));console.log('PASS page rendering and signed-out wallet gate');
})().catch(e=>{console.error(e);process.exitCode=1});
