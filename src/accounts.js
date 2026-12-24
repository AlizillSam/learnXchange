import {mentors} from './data/learnxchangeData.js';

const DB='lx-accounts-v1', SESSION='lx-session-v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(DB))||{users:[],requests:[]}}catch{return {users:[],requests:[]}}};
const save=db=>localStorage.setItem(DB,JSON.stringify(db));
const cleanEmail=s=>String(s||'').trim().toLowerCase();
const id=()=>crypto.randomUUID();
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
async function hashPassword(password,salt){
 if(!crypto.subtle)throw Error('Open the site using localhost or HTTPS to use accounts.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},key,256);
 return hex(new Uint8Array(bits));
}
async function credentials(password){const salt=hex(crypto.getRandomValues(new Uint8Array(16)));return {salt,hash:await hashPassword(password,salt)}}
function publicUser(u){if(!u)return null;const {salt,hash,...profile}=u;return profile}
function makeUser(profile,auth,seed=false){return {id:id(),email:cleanEmail(profile.email),name:profile.name,degree:profile.degree||'',offered:profile.offered||'',wanted:profile.wanted||'',interests:profile.interests||'',balance:seed?24:4,ledger:seed?[{what:'Peer teaching session',amount:'+2',when:'2026-12-18'},{what:'Skill session',amount:'−2',when:'2026-12-15'},{what:'Welcome credits',amount:'+24',when:'2026-12-10'}]:[{what:'Welcome credits',amount:'+4',when:new Date().toISOString()}],mySkills:[],...auth}}
export async function initialize(){
 let db=read();if(db.seeded)return;
 const auth=await credentials('LearnXchange2026!');
 const samples=[{name:'LearnXchange Team',email:'team@learnxchange.demo',degree:'Project team',offered:'Project planning, Digital marketing',wanted:'Excel',interests:'Community learning'},...['Yusra Ihsan','Muhammad Umer Abbas','Sonia Tariq','Safia Rizwan','Noorain Aftab'].map((name,i)=>({name,email:['yusra','umer','sonia','safia','noorain'][i]+'@learnxchange.demo',degree:'LearnXchange founding team',offered:['Partnerships','Web development','User support','Marketing','Finance'][i],wanted:'Peer learning',interests:'Campus community'})),...mentors.map((m,i)=>({name:m.name,email:['areeba','hamza','maham','zain','hira','daniyal','sana','bilal'][i]+'@learnxchange.demo',degree:m.degree,offered:m.skill,wanted:m.learn,interests:m.track}))];
 db=read();if(db.seeded)return;
 for(const p of samples)if(!db.users.some(u=>u.email===p.email))db.users.push(makeUser(p,auth,true));
 db.seeded=true;save(db);
}
export function current(){const session=JSON.parse(sessionStorage.getItem(SESSION)||'null');if(!session||session.expires<Date.now()){sessionStorage.removeItem(SESSION);return null}return publicUser(read().users.find(u=>u.id===session.id))}
export function directory(){return read().users.map(publicUser)}
export function requests(){return read().requests}
export function logout(){sessionStorage.removeItem(SESSION)}
function start(u){sessionStorage.setItem(SESSION,JSON.stringify({id:u.id,expires:Date.now()+7*86400000}));return publicUser(u)}
export async function login(email,password){const u=read().users.find(x=>x.email===cleanEmail(email));if(!u||await hashPassword(password,u.salt)!==u.hash)throw Error('Email or password is incorrect.');return start(u)}
export async function signup(profile,password){
 const email=cleanEmail(profile.email);if(!profile.name.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enter a name and valid email.');
 if(password.length<8)throw Error('Use at least 8 characters for your password.');
 const auth=await credentials(password),db=read();if(db.users.some(u=>u.email===email))throw Error('An account with this email already exists in this browser.');
 const u=makeUser({...profile,name:profile.name.trim(),email},auth);db.users.push(u);save(db);return start(u);
}
export function updateProfile(profile){const db=read(),me=current(),u=db.users.find(x=>x.id===me?.id);if(!u)throw Error('Log in first.');
 if(!profile.name.trim())throw Error('Enter your name.');
 for(const k of ['name','degree','offered','wanted','interests'])u[k]=String(profile[k]||'').trim();
 save(db);return publicUser(u);
}
export function sendRequest(targetId,skill,message){
 const db=read(),me=current(),target=db.users.find(u=>u.id===targetId);
 if(!me||!target||me.id===target.id)throw Error('Choose another member and log in first.');
 if(me.balance<2)throw Error('You need at least 2 credits to request a session.');
 if(db.requests.some(r=>r.from===me.id&&r.to===targetId&&['pending','accepted'].includes(r.status)))throw Error('You already have an open request with this member.');
 db.requests.unshift({id:id(),from:me.id,to:targetId,skill,message,status:'pending',confirmed:[],when:new Date().toISOString()});save(db);
}
export function respond(requestId,action){
 const db=read(),me=current(),r=db.requests.find(x=>x.id===requestId);
 if(!me||!r||![r.from,r.to].includes(me.id))throw Error('Request unavailable.');
 if(action==='accept'&&r.status==='pending'&&r.to===me.id)r.status='accepted';
 else if(action==='decline'&&r.status==='pending'&&r.to===me.id)r.status='declined';
 else if(action==='cancel'&&r.status==='pending'&&r.from===me.id)r.status='cancelled';
 else if(action==='confirm'&&r.status==='accepted'){
  if(!r.confirmed.includes(me.id))r.confirmed.push(me.id);
  if(r.confirmed.includes(r.from)&&r.confirmed.includes(r.to)){
   const learner=db.users.find(u=>u.id===r.from),teacher=db.users.find(u=>u.id===r.to);
   if(learner.balance<2)throw Error('The learner needs 2 credits to complete this session.');
   learner.balance-=2;teacher.balance+=2;
   const when=new Date().toISOString();
   learner.ledger.unshift({what:'Learned '+r.skill,amount:'−2',when});
   teacher.ledger.unshift({what:'Taught '+r.skill,amount:'+2',when});r.status='completed';
  }
 }else throw Error('This action is unavailable.');
 save(db);
}

export async function changePassword(oldPassword,newPassword){
 const me=current(),db=read(),u=db.users.find(x=>x.id===me?.id);
 if(!u)throw Error('Log in first.');
 if(newPassword.length<8)throw Error('Use at least 8 characters for your password.');
 if(await hashPassword(oldPassword,u.salt)!==u.hash)throw Error('Current password is incorrect.');
 const auth=await credentials(newPassword),latest=read(),target=latest.users.find(x=>x.id===u.id);
 if(!target||target.hash!==u.hash)throw Error('Account changed. Please try again.');
 Object.assign(target,auth);save(latest);
}
