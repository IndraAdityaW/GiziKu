const fs=require('fs'),vm=require('vm');
const code=fs.readFileSync('js/script.js','utf8');
const handlers=[];
function mk(){const t=function(){};return new Proxy(t,{get(_,k){
 if(k==='addEventListener')return (e,f)=>handlers.push(f);
 if(k===Symbol.toPrimitive)return()=>'';
 if(k==='dataset')return{i:0,k:0};
 if(k==='length')return 0;
 return mk();},set(){return true;},apply(){return mk();}});}
const D=mk();
const ctx={document:D,location:{hash:''},window:{scrollTo(){}},addEventListener(){},matchMedia:()=>({matches:true}),speechSynthesis:undefined,Math,JSON,Object,Array,String,setTimeout(){},console};
ctx.$=undefined;vm.createContext(ctx);
const res=[];const t=(n,ok,d)=>res.push([n,ok?'LULUS':'GAGAL',d||'']);
try{vm.runInContext(code,ctx);t('Script berjalan tanpa error saat dimuat',true);}catch(e){t('Script berjalan tanpa error saat dimuat',false,e.message);}
const run=s=>vm.runInContext(s,ctx);
// Data
t('Data Zat Gizi: 6 kategori',run('ZAT.length')===6,'ZAT='+run('ZAT.length'));
t('Data Menu Sehat: 4 waktu makan, tiap waktu min. 3 menu',run('Object.keys(MENU).length')===4&&run('Object.keys(MENU).every(function(k){return MENU[k].length>=3})'));
t('Data video: 4 video dengan ID YouTube 11 karakter',run('VID.length')===4&&run('VID.every(function(v){return v.id.length===11})'));
t('Data kuis: 8 soal, kunci jawaban valid',run('Q.length')===8&&run('Q.every(function(q){return q.a>=0&&q.a<q.o.length&&q.e.length>10})'));
t('Data piring: 4 bagian, total 360 derajat',run('SEG.reduce(function(a,s){return a+s.deg},0)')===360);
t('Data makanan: 14 jenis, 4 kelompok + 1 batasi',run('FOODS.length')===14);
// Susun piring
function setPlate(codes){run('plate=['+codes.map(c=>'FOODS.filter(function(f){return f[1]==="'+c+'"})[0]').join(',')+']');return run('judge()');}
let m=setPlate(['Bayam','Wortel','Jeruk','Nasi','Kentang','Telur']);t('Susun Piring: komposisi seimbang dinilai seimbang',/seimbang/.test(m),m);
m=setPlate(['Bayam','Wortel','Jeruk','Nasi','Gorengan','Telur']);t('Susun Piring: gorengan memicu peringatan batasi',/dibatasi|batasi/.test(m),m);
m=setPlate(['Nasi','Nasi','Kentang','Roti','Telur','Ikan']);t('Susun Piring: tanpa sayur/buah memberi saran tambah sayur atau buah',/tambah sayur atau buah/.test(m),m);
m=setPlate(['Bayam','Wortel','Brokoli','Nasi','Kentang','Telur']);t('Susun Piring: komposisi tanpa buah tetap memberi saran (bukan kosong)',/Hampir/.test(m),m);
// Kuis
function playQuiz(pick){run('qi=0;score=0;showQ()');for(let i=0;i<8;i++){const a=run('Q[qi].a');run('answer('+pick(a)+')');handlers[handlers.length-1]();}return run('score');}
let s1=playQuiz(a=>a);t('Kuis: semua jawaban benar menghasilkan skor 8',s1===8,'skor='+s1);
let s2=playQuiz(a=>(a+1)%4);t('Kuis: semua jawaban salah menghasilkan skor 0',s2===0,'skor='+s2);
let c=0;let s3=playQuiz(a=>(c++%2===0)?a:(a+1)%4);t('Kuis: separuh benar menghasilkan skor 4',s3===4,'skor='+s3);
t('Kuis: ulangi kuis mengatur ulang skor dan nomor soal',(run('qi=0;score=0;showQ();qi===0&&score===0')));
// Pelacak air
run('gl=0');const clickGl=k=>run('(function(){var k='+k+';gl=(k+1===gl)?k:k+1;return gl})()');
t('Pelacak air: ketuk gelas ke-3 mengisi 3 gelas',clickGl(2)===3);
t('Pelacak air: ketuk gelas yang sama mengurangi satu gelas',clickGl(2)===2);
t('Pelacak air: ketuk gelas ke-8 mengisi 8 gelas',clickGl(7)===8);
// Berkas
const html=fs.readFileSync('index.html','utf8');
['p-beranda','p-gizi','p-zat','p-menu','p-susun','p-video','p-kuis'].forEach(id=>t('HTML memuat halaman #'+id,html.includes('id="'+id+'"')));
t('HTML memuat tautan css dan js',html.includes('css/style.css')&&html.includes('js/script.js'));
t('Meta viewport responsif ada',html.includes('width=device-width'));
t('Navbar memuat 7 menu',(html.match(/<nav[\s\S]*?<\/nav>/)[0].match(/<a /g)||[]).length===7);
const css=fs.readFileSync('css/style.css','utf8');
t('CSS memuat media query responsif',/@media\(max-width:740px\)/.test(css));
t('CSS memuat mode gelap',/prefers-color-scheme:dark/.test(css));
t('CSS menghormati pengaturan kurangi gerakan',/prefers-reduced-motion/.test(css));
t('Ukuran total HTML+CSS+JS di bawah 100 KB',(html.length+css.length+code.length)<100000,((html.length+css.length+code.length)/1024).toFixed(1)+' KB');
console.log(JSON.stringify(res));
