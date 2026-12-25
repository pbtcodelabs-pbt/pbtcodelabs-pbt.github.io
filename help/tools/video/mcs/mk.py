o=open('old.html',encoding='utf8').read()
css=o[:o.index('</style>')]+'h1,p,.tk,.st,.row b{word-spacing:.13em}'
bg=o[o.index('<div id="bg">'):o.index('<div class="sc" id="s1">')]
def head(i,h,p,top=44): return f'<div class="c" style="top:{top}px"><h1 id="{i}h" style="font-size:46px">{h}</h1><p id="{i}p" style="font-size:28px;margin-top:-4px">{p}</p></div>'
def phone(i,img,x='left:124px',extra=''): return f'<div class="ph" id="{i}f" style="{x};top:215px"><div class="s"><img class="f" id="{i}g" src="{img}.png">{extra}</div></div>'
def tk(i,t,pos): return f'<div class="tk" id="{i}" style="position:absolute;{pos}">{t}</div>'
def foot(i,t): return f'<div class="c" style="top:842px"><p id="{i}">{t}</p></div>'
def sc(i,b): return f'<div class="sc" id="{i}">{b}</div>\n'
L='left:34px'; R='right:34px'
def row(i,c,e,b): return f'<div class="row {c}" id="{i}" style="margin-bottom:16px"><div class="e">{e}</div><div><b>{b}</b></div></div>'
h=''
MCS='<bdi style="font:800 %spx/1.5 Arial;color:%s">My City Shines</bdi>'
h+=sc('s1','<div class="c" style="top:120px"><img id="a0" src="icon-512.png" style="width:210px;border-radius:48px;box-shadow:0 0 0 4px #d4af37,0 18px 50px #0009"></div><div class="c" style="top:375px"><div id="a1">'+MCS%(62,'#fde68a')+'</div></div><div class="c" style="top:500px"><h1 id="a2" style="font-size:44px">آپ کا شہر، آپ کا کاروبار</h1><h1 id="a3" style="font-size:44px">آپ کی پہچان</h1></div><div class="c" style="top:725px"><span class="st" id="a4" style="font-size:31px">پورا شہر، ایک ہی ایپ میں</span></div>')
h+=sc('s2','<div class="c" style="top:80px"><h1 id="b0" style="font-size:46px">کیا <i>آپ بھی</i> پریشان ہیں؟</h1></div><div class="c" style="top:290px">'+row('b1','no','🏪','دکان اچھی ہے، گاہک کو پتہ نہیں')+row('b2','no','🔧','اچھا کاریگر وقت پر نہیں ملتا')+row('b3','no','📞','ضرورت پر نمبر نہیں ملتا')+'</div><div class="c" style="top:700px"><h1 id="b4" style="font-size:39px"><i>اب سب کچھ ایک ایپ میں</i></h1></div>')
h+=sc('s3',head('c','شہر کے <i>کاروبار ڈھونڈیں</i>','دکان ہو یا کاریگر، سب ایک جگہ')+phone('c','home',L,'<img class="f" id="c9" src="comm.png">')+'<div class="tap" id="ct" style="left:0;top:0"></div>'+tk('c1','📍 اپنا علاقہ چنیں','right:18px;top:360px')+tk('c2','📞 ایک ٹچ پر کال','right:18px;top:460px')+tk('c3','💬 واٹس ایپ بھی','right:18px;top:560px')+tk('c5','⭐ پسندیدہ الگ','right:18px;top:660px')+foot('c4','نہ پوچھنا پڑے، <span class="g">نہ بھٹکنا پڑے</span>'))
h+=sc('s4',head('d','کسی کا <i>نمبر چاہیے</i>؟','پورے شہر کی فون ڈائریکٹری')+phone('d','dir',R)+tk('d1','🔎 نام سے تلاش','left:20px;top:400px')+tk('d2','📱 نمبر سے تلاش','left:20px;top:500px')+foot('d4','پرانی ڈائری کی <span class="g">ضرورت نہیں</span>'))
h+=sc('s5',head('e','شہر کی <i>ضروری جگہیں</i>','پتہ اور فون نمبر، دونوں ساتھ')+phone('e','places',L)+tk('e1','🏥 ہسپتال','right:30px;top:360px')+tk('e2','🏫 سکول','right:30px;top:450px')+tk('e3','🕌 مسجد','right:30px;top:540px')+tk('e5','🚌 بس اڈا','right:30px;top:630px')+foot('e4','نئے شہر میں بھی <span class="g">راستہ آسان</span>'))
h+=sc('s6',head('f','آپ کی دکان کا <i>اپنا صفحہ</i>','تصویر، نمبر اور پتہ، سب سامنے')+phone('f','prof',R)+tk('f1','🖼️ دکان کی تصویر','left:16px;top:360px')+tk('f2','📞 کال کا بٹن','left:16px;top:460px')+tk('f3','🆔 اپنا MCS نمبر','left:16px;top:560px')+tk('f4','📤 سب کو بھیجیں','left:16px;top:660px')+foot('f5','گاہک <span class="g">سیدھا آپ تک</span> پہنچے'))
h+=sc('s7',head('g','<i>کاروباری ٹولز</i> بھی ساتھ','الگ الگ ایپس کی ضرورت نہیں')+phone('g','tools',L,'<img class="f" id="g9" src="bill.png">')+'<div class="tap" id="gt" style="left:0;top:0"></div>'+tk('g1','🧾 بل بنائیں','right:20px;top:360px')+tk('g2','📒 کھاتہ رکھیں','right:20px;top:460px')+tk('g3','🧮 نفع کا حساب','right:20px;top:560px')+tk('g5','🌙 زکوٰۃ کا حساب','right:20px;top:660px')+foot('g4','بل بنا کر <span class="g">واٹس ایپ پر بھیجیں</span>'))
h+=sc('s8',head('i','<i>نماز</i> کے اوقات ہوم پر','اپنے شہر کے حساب سے')+phone('i','isl',R)+tk('i1','🕌 مسجد کا وقت','left:20px;top:380px')+tk('i2','🌙 رمضان میں','left:20px;top:490px')+tk('i3','🥣 سحری کا وقت','left:20px;top:575px')+tk('i4','🌴 افطاری کا وقت','left:20px;top:660px')+foot('i5','کتنا وقت باقی ہے، <span class="g">سب سامنے</span>'))
h+=sc('s10','<div class="c" style="top:85px"><h1 id="k0">اپنا کاروبار <i>کیسے ڈالیں</i>؟</h1></div><div class="c" style="top:235px">'+row('k1','ok','1️⃣','ایپ میں اپنا اکاؤنٹ بنائیں')+row('k2','ok','2️⃣','دکان کی تصویر اور پتہ ڈالیں')+row('k3','ok','3️⃣','پلے اسٹور سے ممبرشپ لیں')+row('k4','ok','✅','کاروبار سب کے سامنے')+'</div>')
h+=sc('s11','<div class="c" style="top:110px"><img id="l0" src="icon-512.png" style="width:180px;border-radius:42px;box-shadow:0 0 0 4px #d4af37,0 18px 50px #0009"></div><div class="c" style="top:325px"><div id="l1">'+MCS%(56,'#fde68a')+'</div></div><div class="c" style="top:450px"><h1 id="l2" style="font-size:46px">آج ہی اپنا کاروبار<br><i>شہر کے سامنے لائیں</i></h1></div><div class="c" style="top:670px"><p id="l3" style="font-size:33px">پلے اسٹور میں لکھیں</p><div id="l4" style="display:inline-block;background:#fffdf5;border:3px solid #d4af37;border-radius:99px;padding:6px 34px;margin-top:6px">🔍 '+MCS%(34,'#064e3b')+'</div></div>')
js='''const A=[],$=i=>document.getElementById(i);
const an=(e,k,d,u,z='ease-out',f='both')=>{const a=$(e).animate(k,{delay:d*1000,duration:u*1000,easing:z,fill:f});a.pause();A.push(a)};
const up=(e,t)=>an(e,[{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'none'}],t,.6),pop=(e,t)=>an(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.07)',offset:.7},{opacity:1,transform:'scale(1)'}],t,.7),sl=(e,t,x)=>an(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],t,.55),beat=(e,t,u)=>{for(let i=0;i<u;i++)an(e,[{scale:1},{scale:1.07},{scale:1}],t+i,1,'ease-in-out','none')};
const zoom=(e,t,x,y,s,back)=>{an(e,[{transform:'none'},{transform:`scale(${s})`}],t,.9,'ease-in-out','forwards');$(e).style.transformOrigin=x+'% '+y+'%';if(back)an(e,[{transform:`scale(${s})`},{transform:'none'}],back,.8,'ease-in-out','forwards')};
const Q=[['s1',3.6],['s2',4.6],['s3',7.2],['s4',4.8],['s5',5],['s6',5.8],['s7',7],['s8',5.8],['s10',5.4],['s11',4.8]],B={};let Z=0;Q.forEach(([k,u],i)=>{B[k]=Z;an(k,i==Q.length-1?[{opacity:0},{opacity:1,offset:.1},{opacity:1}]:i==0?[{opacity:1},{opacity:1,offset:1-.3/u},{opacity:0}]:[{opacity:0},{opacity:1,offset:.3/u},{opacity:1,offset:1-.3/u},{opacity:0}],Z,u,'linear','none');Z+=u});window.END=Z;
an('s11',[{opacity:1},{opacity:1}],Z-.1,.1,'linear','forwards');an('bg',[{transform:'scale(1)'},{transform:'scale(1.12)'}],0,Z,'linear');an('pb',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],0,Z,'linear');
let b;const hd=(i,x)=>{up(i+'h',b+.1);up(i+'p',b+.35);x?sl(i+'f',b+.5,x):up(i+'f',b+.5)};
an('a0',[{scale:.9},{scale:1}],0,.8);up('a1',.1);up('a2',.6);up('a3',.9);pop('a4',1.5);beat('a4',2.4,1);
b=B.s2;up('b0',b+.1);sl('b1',b+.6,90);sl('b2',b+1.3,-90);sl('b3',b+2,90);pop('b4',b+3);beat('b4',b+3.8,1);
const TAP=(e,t)=>an(e,[{opacity:0,transform:'scale(2)'},{opacity:1,transform:'scale(1)',offset:.5},{opacity:1,transform:'scale(.75)',offset:.75},{opacity:0,transform:'scale(1.5)'}],t,.8),SW=(e,t)=>an(e,[{opacity:0},{opacity:1}],t,.35);
b=B.s3;hd('c',-120);TAP('ct',b+1.7);SW('c9',b+2.4);sl('c1',b+2.8,90);sl('c2',b+3.5,90);sl('c3',b+4.2,90);sl('c5',b+4.9,90);up('c4',b+5.4);
b=B.s4;hd('d',120);sl('d1',b+1.5,-90);sl('d2',b+2.3,-90);up('d4',b+3);
b=B.s5;hd('e',-120);sl('e1',b+1.3,90);sl('e2',b+1.8,90);sl('e3',b+2.3,90);sl('e5',b+2.8,90);up('e4',b+3.3);
b=B.s6;hd('f',120);sl('f1',b+1.4,-90);sl('f2',b+2.1,-90);sl('f3',b+2.8,-90);sl('f4',b+3.5,-90);up('f5',b+4);
b=B.s7;hd('g',-120);TAP('gt',b+1.8);SW('g9',b+2.5);sl('g1',b+2.8,90);sl('g2',b+3.5,90);sl('g3',b+4.1,90);sl('g5',b+4.7,90);up('g4',b+5.2);
b=B.s8;hd('i',120);sl('i1',b+1.4,-90);sl('i2',b+2.2,-90);sl('i3',b+2.8,-90);sl('i4',b+3.4,-90);up('i5',b+4);
b=B.s10;up('k0',b+.1);sl('k1',b+.5,90);sl('k2',b+1.3,-90);sl('k3',b+2.1,90);sl('k4',b+2.9,-90);beat('k4',b+3.7,1);
b=B.s11;pop('l0',b);up('l1',b+.2);up('l2',b+.6);up('l3',b+1.1);pop('l4',b+1.4);beat('l4',b+2.3,2);
const at=(t,f,x,y)=>{const F=$(f),k=Math.max(274/412,600/872);$(t).style.left=F.offsetLeft+9+x*k-(412*k-274)/2+'px';$(t).style.top=F.offsetTop+9+y*k+'px'};at('ct','cf',71,440);at('gt','gf',106,276);
window.seek=t=>A.forEach(a=>a.currentTime=t*1000);'''
open('v.html','w',encoding='utf8').write(css+'</style><body><div id="st">\n'+bg+h+'<div class="bar"><i id="pb"></i></div>\n<script>\n'+js+'\n</script></div></body></html>')
