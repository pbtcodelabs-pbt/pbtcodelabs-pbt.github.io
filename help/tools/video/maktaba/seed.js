// نقلی کتب خانہ — نام / نمبر فرضی (کتابوں کے نام مشہور کتب)
(()=>{if(localStorage.getItem('__seed'))return;const T=Date.now(),D=864e5,W=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),d=n=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi'}).format(new Date(T+n*D));
localStorage.setItem('__seed','1');sessionStorage.setItem('maAccOk','1');
W('maAccV1',{name:'مولانا محمد یوسف',mob:'03001234567',dist:'لاہور',salt:'x',ph:'x',at:T-40*D});W('maIdV1',{id:'MA48210',dev:'demo',at:T-40*D,sub:1});
W('maktaba-aziz-lic',{uid:'DEMO1234',exp:d(200),iss:d(-20),code:'SRV',chk:d(0),name:''});W('maktaba-aziz-trial',d(-40));W('maRefMeV1',{ok:true,sub:true,code:'48210',t:T,list:[]});
W('maktaba-aziz-brand',{name:'مکتبہ یوسفیہ',line1:'',address:'لاہور'});W('maktaba-aziz-drive',{lastDrive:new Date(T).toISOString()});W('maktaba-aziz-drivegate',d(0));W('maktaba-aziz-everem',d(0));W('maktaba-aziz-phonefile',d(0));
const B=`tafseer|تفسیر ابن کثیر|حافظ ابن کثیر|5
tafseer|معارف القرآن|مفتی محمد شفیع|8
tafseer|تفسیر عثمانی|علامہ شبیر احمد عثمانی|2
tafseer|بیان القرآن|مولانا اشرف علی تھانوی|3
hadith|صحیح بخاری|امام بخاری|8
hadith|صحیح مسلم|امام مسلم|6
hadith|جامع ترمذی|امام ترمذی|2
hadith|سنن ابی داؤد|امام ابو داؤد|3
hadith|مشکوٰۃ المصابیح|علامہ خطیب تبریزی|3
hadith|ریاض الصالحین|امام نووی|2
hadith|معارف الحدیث|مولانا محمد منظور نعمانی|8
fiqh|ہدایہ|علامہ مرغینانی|4
fiqh|بہشتی زیور|مولانا اشرف علی تھانوی|1
fiqh|فتاویٰ عالمگیری|علماء کی جماعت|10
fiqh|قدوری|امام قدوری|1
seerat|الرحیق المختوم|مولانا صفی الرحمٰن مبارکپوری|1
seerat|سیرت النبی|علامہ شبلی نعمانی|7
seerat|سیرت مصطفیٰ|مولانا محمد ادریس کاندھلوی|3
seerat|نبی رحمت|مولانا ابو الحسن علی ندوی|1
tareekh|تاریخ ابن خلدون|علامہ ابن خلدون|8
tareekh|البدایہ والنہایہ|حافظ ابن کثیر|8
usool-hadith|نخبۃ الفکر|حافظ ابن حجر عسقلانی|1
usool-fiqh|اصول الشاشی|نظام الدین الشاشی|1
usool-fiqh|نور الانوار|ملا جیون|2
kalam|شرح عقائد|علامہ تفتازانی|1
shairi|بانگ درا|علامہ محمد اقبال|1
shairi|بال جبریل|علامہ محمد اقبال|1`.split('\n').map((x,i)=>{const [cat,name,author,p]=x.split('|');return{id:'b'+i,cat,name,author,parts:+p,publisher:['مکتبہ رحمانیہ','دارالاشاعت','ادارہ اسلامیات'][i%3],price:600*p+250,pages:420*p,added:new Date(T-(60-i)*D).toISOString()}});
B[4].loan={name:'مولانا عبدالکریم',phone:'03005550001',date:d(-6)};B[15].loan={name:'محمد احمد',phone:'03005550002',date:d(-3)};
const n=(i,b,vol,page,text,tp)=>({id:'n'+i,book:b,vol,page,text,ts:T-i*36e5,topics:tp});
W('maktaba-aziz-data-v1',{books:B,cats:[],catNames:{},loanLog:[],topics:[{id:'t1',name:'نماز کی اہمیت'},{id:'t2',name:'والدین کے حقوق'},{id:'t3',name:'رمضان المبارک'}],
notes:[n(1,'b10',3,'112','نماز کے فضائل کا باب',['t1']),n(2,'b8',1,'58','نماز کی پابندی کا بیان',['t1']),n(3,'b12',1,'140','نماز کے مسائل کی تفصیل',['t1']),n(4,'b9',1,'201','والدین کے ساتھ حسن سلوک کا باب',['t2']),n(5,'b1',5,'464','والدین کے ادب کی بحث',['t2']),n(6,'b10',4,'95','روزے کے فضائل',['t3'])],
artTopics:[{id:'a1',name:'اصلاحی مضامین'}],articles:[['وقت کی قدر','وقت اللہ تعالیٰ کی بڑی نعمت ہے۔ جو طالب علم وقت کی حفاظت کرتا ہے وہی آگے بڑھتا ہے۔'],['مطالعہ کا طریقہ','مطالعہ روزانہ ہو، تھوڑا ہو مگر مسلسل ہو۔ اہم بات فوراً لکھ لیں۔'],['استاد کا ادب','علم ادب سے آتا ہے۔ استاد کی دعا طالب علم کا سرمایہ ہے۔']].map((x,i)=>({id:'r'+i,title:x[0],body:x[1],tp:'a1',links:[],ts:T-i*D,upd:T-i*D})),
progs:[['سیرت النبی کانفرنس',2,'جامع مسجد نور','لاہور'],['تقریب ختم بخاری',5,'جامعہ فاروقیہ','ملتان'],['اصلاحی بیان',9,'جامع مسجد مدینہ','فیصل آباد']].map((x,i)=>({id:'p'+i,title:x[0],date:d(x[1]),day:new Intl.DateTimeFormat('ur',{weekday:'long'}).format(new Date(T+x[1]*D)),time:'',timeNote:'بعد نماز عشاء',place:x[2],city:x[3],province:'پنجاب',inviter:'مولانا عبدالکریم',phone:'03005550003',note:'',poster:'',loc:'',lat:null,lng:null,added:new Date(T).toISOString()}))});})();
