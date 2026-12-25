const go=(p,s)=>p.evaluate(s=>{HIDE();goTo(s)},s);
const G={homeb:p=>go(p,'home'),stock:p=>go(p,'products'),
bill:p=>p.evaluate(()=>{BILL(2,[[0,2],[1,3],[3,1],[2,5]],5000);renderBillingProductGrid();window.scrollTo(0,0)}),
cart:async p=>{await G.bill(p);await p.waitForTimeout(500);const t=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,div')].filter(e=>/items?/i.test(e.textContent)&&e.textContent.length<60&&e.getBoundingClientRect().top>650&&e.getBoundingClientRect().width>200).pop();const r=b&&b.getBoundingClientRect();b&&b.click();return b&&[b.id,b.className,b.textContent.trim().slice(0,60),r.left+r.width/2,r.top+r.height/2]});console.log('cart',JSON.stringify(t))},
inv:p=>p.evaluate(()=>{const c=customersData.find(x=>x.name==='Hamza Store');openInvoicePreview(invoicesData.find(x=>x.customer_id===c.customer_id).invoice_id)}),
cust:p=>p.evaluate(()=>{goTo('parties');renderPartyList('')}),
rem:p=>p.evaluate(()=>{goTo('parties');renderPartyList('');openCustomerReminderModal(customersData.find(x=>x.name==='Hamza Store').customer_id)}),
dash:p=>go(p,'dashboard'),trend:p=>go(p,'trends'),users:p=>go(p,'users'),hist:p=>go(p,'billhistory'),stockadj:p=>go(p,'stockadjustment')};
const k=process.argv.slice(2);Promise.all([0,1,2,3].map(w=>w<k.length&&require('./cap.cjs').go(async p=>{for(let j=w;j<k.length;j+=4){await p.evaluate(()=>HIDE());try{await G[k[j]](p)}catch(e){console.log(k[j],e.message)}await p.waitForTimeout(1500);await p.evaluate(()=>{document.querySelectorAll('[id*=pbthd],[class*=pbthd]').forEach(e=>e.style.setProperty('visibility','hidden','important'))});await p.screenshot({path:k[j]+'.png'})}},2)))
