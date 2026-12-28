// 잠긴 내용(data.json)을 풀고 다시 잠그는 도구.
//   PASSWORD=... node tools/lock.mjs unlock   data.json -> private/app.html
//   PASSWORD=... node tools/lock.mjs lock     private/app.html -> data.json
// private/ 폴더는 저장소에 올리지 않는다.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {webcrypto as c} from 'node:crypto';
const pw=process.env.PASSWORD,b64=b=>Buffer.from(b).toString('base64'),un=s=>Buffer.from(s,'base64');
if(!pw)throw new Error('PASSWORD가 필요합니다');
const old=existsSync('data.json')?JSON.parse(readFileSync('data.json','utf8')):null;
const derive=async(salt,n)=>c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:n},await c.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const open=async o=>c.subtle.decrypt({name:'AES-GCM',iv:un(o.iv)},await derive(un(o.salt),o.n),un(o.data));
if(process.argv[2]==='unlock'){mkdirSync('private',{recursive:true});writeFileSync('private/app.html',Buffer.from(await open(old)))}
else{
  // 비밀번호가 그대로면 salt도 그대로 두어, 기기에 기억된 열쇠가 계속 쓰이게 한다.
  const same=old&&await open(old).then(()=>true,()=>false);
  const salt=same?un(old.salt):c.getRandomValues(new Uint8Array(16)),n=same?old.n:600000,iv=c.getRandomValues(new Uint8Array(12));
  const data=await c.subtle.encrypt({name:'AES-GCM',iv},await derive(salt,n),readFileSync('private/app.html'));
  writeFileSync('data.json',JSON.stringify({n,salt:b64(salt),iv:b64(iv),data:b64(data)}));
}
