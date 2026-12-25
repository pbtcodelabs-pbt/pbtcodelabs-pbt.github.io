const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R='/home/user/hifz-progress',T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'};
http.createServer((q,s)=>{let p=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';try{const b=fs.readFileSync(p);s.setHeader('content-type',T[path.extname(p)]||'application/octet-stream');s.end(b)}catch(e){s.statusCode=404;s.end()}}).listen(8141);
const D=864e5,now=Date.now();
(async()=>{const b=await chromium.launch();
await Promise.all([['home20','جامعہ نور','قاری احمد','61006',20],['home50','جامعہ نور','قاری احمد','61006',50],['friend','جامعہ فاروقیہ','قاری بلال','61245',0]].map(async([nm,mad,per,id,left])=>{
 const c=await b.newContext({viewport:{width:412,height:880},deviceScaleFactor:2,serviceWorkers:'block'});await c.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
 await c.addInitScript(({mad,per,id,left,now,D})=>{if(!sessionStorage.i){sessionStorage.i=1;const at=left?now-60*D:now-3600e3;
  localStorage.setItem('jamia_mdid_v1',JSON.stringify({id:'MD'+id,dev:'d'+id,mad,per,mob:'03001234567',dist:'لاہور',at,sAt:at}));localStorage.setItem('jamia_trial_v4',JSON.stringify({start:at}));
  if(left)localStorage.setItem('jamia_act_v4',JSON.stringify({expiry:now+left*D,md:'MD'+id,at:now-50*D}));localStorage.setItem('jamia_mdrefme_v1',JSON.stringify({ok:true,sub:!!left,t:now}))}},{mad,per,id,left,now,D});
 const p=await c.newPage();await p.goto('http://localhost:8141/index.html');await p.waitForTimeout(4500);
 await p.evaluate(()=>{const i=document.querySelector('#jm52 input');if(i){i.value='1234';i.dispatchEvent(new Event('input',{bubbles:true}))}});await p.waitForTimeout(300);await p.evaluate(()=>{const b=[...document.querySelectorAll('#jm52 button')].find(x=>/داخل/.test(x.textContent));b&&b.click()});await p.waitForTimeout(3000);
 const cl=t=>p.evaluate(t=>{const x=[...document.querySelectorAll('button,a,[onclick]')].filter(e=>e.offsetParent&&e.textContent.trim().includes(t)).pop();x&&x.click();return !!x},t);
 await cl('بعد میں');await p.waitForTimeout(700);
 await p.evaluate(()=>{const n=[...document.querySelectorAll('body *')].filter(e=>/چالو کرنے کے لیے/.test(e.textContent)&&e.getClientRects().length&&e.getBoundingClientRect().height>25).pop();if(n)n.style.setProperty('display','none','important')});
 await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/'+nm+'.png'});
 if(nm==='home20'){console.log(await cl('دعوتی میسج بنائیں'));await p.waitForTimeout(700);const ins=await p.$$('#md257 input, #md259a input, .bx input');console.log(ins.length);
  const v=['جامعہ فاروقیہ','قاری بلال','03001234567'];let k=0;for(const i of ins){if(await i.isVisible()&&k<3)await i.fill(v[k++])}await p.screenshot({path:__dirname+'/form.png'})}
}));await b.close();process.exit()})()
