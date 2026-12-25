o=open('old.html',encoding='utf8').read()
css=o[:o.index('</style>')]
bg=o[o.index('<div id="bg">'):o.index('<div class="sc" id="s1">')]
def head(i,h,p,top=44): return f'<div class="c" style="top:{top}px"><h1 id="{i}h" style="font-size:46px">{h}</h1><p id="{i}p" style="font-size:28px;margin-top:-4px">{p}</p></div>'
def phone(i,img,x='left:124px',extra=''): return f'<div class="ph" id="{i}f" style="{x};top:215px"><div class="s"><img class="f" id="{i}g" src="{img}.png">{extra}</div></div>'
def tk(i,t,pos): return f'<div class="tk" id="{i}" style="position:absolute;{pos}">{t}</div>'
def foot(i,t): return f'<div class="c" style="top:842px"><p id="{i}">{t}</p></div>'
def sc(i,b): return f'<div class="sc" id="{i}">{b}</div>\n'
L='left:34px'; R='right:34px'
def row(i,c,e,b): return f'<div class="row {c}" id="{i}" style="margin-bottom:16px"><div class="e">{e}</div><div><b>{b}</b></div></div>'
h=''
h+=sc('s1','<div class="c" style="top:120px"><img id="a0" src="icon-512.png" style="width:210px;border-radius:48px;box-shadow:0 0 0 4px #d4af37,0 18px 50px #0009"></div><div class="c" style="top:365px"><h1 id="a1" style="font-size:64px;line-height:1.7"><i>مدرسہ مینجمنٹ</i></h1></div><div class="c" style="top:510px"><h1 id="a2" style="font-size:42px">پورے مدرسے کا ریکارڈ</h1><h1 id="a3" style="font-size:42px">اب آپ کے موبائل پر</h1></div><div class="c" style="top:725px"><span class="st" id="a4" style="font-size:31px">حفظ، ناظرہ، گردان</span></div>')
h+=sc('s2','<div class="c" style="top:80px"><h1 id="b0" style="font-size:46px">کیا <i>آپ بھی</i> پریشان ہیں؟</h1></div><div class="c" style="top:290px">'+row('b1','no','📒','رجسٹر میں وقت لگتا ہے')+row('b2','no','❓','کس بچے کا کیا سبق تھا، یاد نہیں')+row('b3','no','📞','والدین بار بار پوچھتے ہیں')+'</div><div class="c" style="top:700px"><h1 id="b4" style="font-size:44px"><i>اب سب کچھ ایک ایپ میں</i></h1></div>')
h+=sc('s3',head('c','ایک ٹچ میں <i>حاضری</i>','جو بچہ نہیں آیا، بس اسی پر ٹچ کریں')+phone('c','att',L)+'<div class="tap" id="ct" style="left:0;top:0"></div>'+tk('c1','🕌 دن کی 6 نشستیں','right:18px;top:350px')+tk('c2','❌ غیر حاضر الگ','right:18px;top:450px')+tk('c3','✅ باقی سب حاضر','right:18px;top:550px')+foot('c4','پوری جماعت کی حاضری <span class="g">منٹوں میں</span>'))
h+=sc('s4',head('d','روز کا <i>سبق، سبقی، منزل</i>','ہر بچے کا اندراج ایک ہی صفحے پر')+phone('d','stu',R)+tk('d1','📖 سبق','left:30px;top:400px')+tk('d2','🔁 سبقی','left:30px;top:490px')+tk('d3','📚 منزل','left:30px;top:580px')+tk('d5','⚠️ غلطیاں بھی','left:30px;top:670px')+foot('d4','پارہ اور مقدار، <span class="g">سب محفوظ</span>'))
h+=sc('s5',head('e','آج کس کا <i>کام باقی</i> ہے؟','پوری جماعت ایک نظر میں')+phone('e','live')+foot('e4','سبز مکمل، <span class="g">سرخ ابھی باقی</span>'))
h+=sc('s6',head('f','کون <i>آگے</i>، کون <i>کمزور</i>؟','ہر بچے کو 10 میں سے نمبر')+phone('f','perf',L)+tk('f1','🟢 بہترین','right:26px;top:400px')+tk('f2','🟡 توجہ چاہیے','right:26px;top:500px')+foot('f5','کمزور بچہ <span class="g">فوراً نظر آئے</span>'))
h+=sc('s7',head('g','امتحان کا <i>نتیجہ تیار</i>','نمبر لکھیں، باقی کام ایپ کرے')+phone('g','res',R)+tk('g1','🧮 کل نمبر خود','left:22px;top:400px')+tk('g2','📊 فیصد خود','left:22px;top:500px')+tk('g3','🏆 پوزیشن خود','left:22px;top:600px')+foot('g4','ہاتھ سے <span class="g">جمع تفریق ختم</span>'))
h+=sc('s8',head('i','<i>والدین</i> گھر بیٹھے دیکھیں','بچے کی حاضری، سبق اور منزل')+phone('i','par',L,'<img class="f" id="i9" src="poster.png">')+tk('i1','🔗 ہر بچے کا لنک','right:16px;top:350px')+tk('i2','🔑 پن سے محفوظ','right:16px;top:440px')+tk('i3','🖼️ رنگین رپورٹ','right:16px;top:560px')+tk('i4','💬 واٹس ایپ پر','right:16px;top:650px')+foot('i5','والدین بھی <span class="g">مطمئن</span>، استاد بھی'))
h+=sc('s9','<div class="c" style="top:85px"><h1 id="k0">اور <i>فکر کی بات نہیں</i></h1></div><div class="c" style="top:235px">'+row('k1','ok','📴','انٹرنیٹ کے بغیر بھی کھلے')+row('k2','ok','📲','نیا موبائل؟ اکاؤنٹ واپس')+row('k3','ok','☁️','گوگل ڈرائیو پر بیک اپ')+row('k4','ok','❓','ہر سوال کا جواب ہیلپ ڈیسک پر')+'</div>')
h+=sc('sv',head('v','دوست کو <i>دعوت دیں</i>','اور 30 دن مفت پائیں')+phone('v','homeb',L,'<img class="f" id="v9" src="msg.png">')+'<div class="tap" id="vt" style="left:0;top:0"></div>'+tk('v1','📨 دعوتی میسج بھیجیں','right:16px;top:330px;font-size:25px')+tk('v2','🕌 دوست پہلا پیکج لے','right:16px;top:430px;font-size:25px')+'<div id="v3" style="position:absolute;right:16px;top:545px"><span class="dy" style="font-size:62px"><span>30</span><u style="font-size:34px">دن مفت</u></span></div>'+tk('v4','👥 جتنے دوست، اتنے مہینے','right:16px;top:700px;font-size:23px')+foot('v5','پیکج لینے والے <span class="g">ہر ممبر کے لیے</span>'))
h+=sc('s11','<div class="c" style="top:110px"><img id="l0" src="icon-512.png" style="width:170px;border-radius:40px;box-shadow:0 0 0 4px #d4af37,0 18px 50px #0009"></div><div class="c" style="top:310px"><h1 id="l1" style="font-size:54px"><i>مدرسہ مینجمنٹ</i></h1></div><div class="c" style="top:440px"><span class="dy" id="l2" style="font-size:78px"><span>7</span><u style="font-size:44px">دن مفت</u></span></div><div class="c" style="top:640px"><p id="l3" style="font-size:36px">آج ہی اپنا مدرسہ شامل کریں</p><p id="l4" style="font-size:28px;color:#fde68a">میسج میں دیے گئے لنک کو دبائیں</p></div>')
js='''const A=[],$=i=>document.getElementById(i);
const an=(e,k,d,u,z='ease-out',f='both')=>{const a=$(e).animate(k,{delay:d*1000,duration:u*1000,easing:z,fill:f});a.pause();A.push(a)};
const up=(e,t)=>an(e,[{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'none'}],t,.6),pop=(e,t)=>an(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.07)',offset:.7},{opacity:1,transform:'scale(1)'}],t,.7),sl=(e,t,x)=>an(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],t,.55),beat=(e,t,u)=>{for(let i=0;i<u;i++)an(e,[{scale:1},{scale:1.07},{scale:1}],t+i,1,'ease-in-out','none')};
const zoom=(e,t,x,y,s,back)=>{an(e,[{transform:'none'},{transform:`scale(${s})`}],t,.9,'ease-in-out','forwards');$(e).style.transformOrigin=x+'% '+y+'%';if(back)an(e,[{transform:`scale(${s})`},{transform:'none'}],back,.8,'ease-in-out','forwards')};
const Q=[['s1',3.6],['s2',4.6],['s3',5.4],['s4',5.4],['s5',4.8],['s6',4.6],['s7',4.8],['s8',7],['s9',5],['sv',7.6],['s11',4]],B={};let Z=0;Q.forEach(([k,u],i)=>{B[k]=Z;an(k,i==Q.length-1?[{opacity:0},{opacity:1,offset:.1},{opacity:1}]:i==0?[{opacity:1},{opacity:1,offset:1-.3/u},{opacity:0}]:[{opacity:0},{opacity:1,offset:.3/u},{opacity:1,offset:1-.3/u},{opacity:0}],Z,u,'linear','none');Z+=u});window.END=Z;
an('s11',[{opacity:1},{opacity:1}],Z-.1,.1,'linear','forwards');an('bg',[{transform:'scale(1)'},{transform:'scale(1.12)'}],0,Z,'linear');an('pb',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],0,Z,'linear');
let b;const hd=(i,x)=>{up(i+'h',b+.1);up(i+'p',b+.35);x?sl(i+'f',b+.5,x):up(i+'f',b+.5)};
an('a0',[{scale:.9},{scale:1}],0,.8);up('a1',.1);up('a2',.6);up('a3',.9);pop('a4',1.5);beat('a4',2.4,1);
b=B.s2;up('b0',b+.1);sl('b1',b+.6,90);sl('b2',b+1.3,-90);sl('b3',b+2,90);pop('b4',b+3);beat('b4',b+3.8,1);
const TAP=(e,t)=>an(e,[{opacity:0,transform:'scale(2)'},{opacity:1,transform:'scale(1)',offset:.5},{opacity:1,transform:'scale(.75)',offset:.75},{opacity:0,transform:'scale(1.5)'}],t,.8);
b=B.s3;hd('c',-120);TAP('ct',b+1.5);sl('c1',b+1.5,90);sl('c2',b+2.3,90);sl('c3',b+3.1,90);up('c4',b+3.7);
b=B.s4;hd('d',120);sl('d1',b+1.7,-90);sl('d2',b+2.3,-90);sl('d3',b+2.9,-90);sl('d5',b+3.5,-90);up('d4',b+3.9);
b=B.s5;hd('e',0);up('e4',b+2.2);
b=B.s6;hd('f',-120);sl('f1',b+1.5,90);sl('f2',b+2.2,90);up('f5',b+2.8);
b=B.s7;hd('g',120);sl('g1',b+1.4,-90);sl('g2',b+2,-90);sl('g3',b+2.6,-90);up('g4',b+3.2);
b=B.s8;hd('i',-120);sl('i1',b+1.4,90);sl('i2',b+2.1,90);an('i9',[{opacity:0},{opacity:1}],b+3.1,.4);sl('i3',b+3.4,90);sl('i4',b+4.1,90);up('i5',b+4.7);
b=B.s9;up('k0',b+.1);sl('k1',b+.5,90);sl('k2',b+1.2,-90);sl('k3',b+1.9,90);sl('k4',b+2.6,-90);
b=B.sv;hd('v',-120);TAP('vt',b+1.9);an('v9',[{opacity:0},{opacity:1}],b+2.6,.35);sl('v1',b+2.8,90);sl('v2',b+3.6,90);pop('v3',b+4.3);beat('v3',b+5.1,1);sl('v4',b+5.1,90);up('v5',b+5.5);
b=B.s11;pop('l0',b);up('l1',b+.2);pop('l2',b+.6);beat('l2',b+1.5,2);up('l3',b+.9);up('l4',b+1.1);
const at=(t,f,x,y)=>{const F=$(f),k=Math.max(274/412,600/872);$(t).style.left=F.offsetLeft+9+x*k-(412*k-274)/2+'px';$(t).style.top=F.offsetTop+9+y*k+'px'};at('ct','cf',251,533);at('vt','vf',107,335);
window.seek=t=>A.forEach(a=>a.currentTime=t*1000);'''
open('v.html','w',encoding='utf8').write(css+'</style><body><div id="st">\n'+bg+h+'<div class="bar"><i id="pb"></i></div>\n<script>\n'+js+'\n</script></div></body></html>')