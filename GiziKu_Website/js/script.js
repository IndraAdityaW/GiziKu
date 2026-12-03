var $=function(s){return document.querySelector(s)};
var PAGES=['beranda','gizi','zat','menu','susun','video','kuis'];

/* Navigasi: halaman dipilih lewat #hash */
function route(){
  var h=location.hash.slice(1); if(PAGES.indexOf(h)<0) h='beranda';
  PAGES.forEach(function(p){ $('#p-'+p).hidden=(p!==h); });
  document.querySelectorAll('nav a').forEach(function(a){
    if(a.getAttribute('href')==='#'+h) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  stopSpeech(); window.scrollTo(0,0);
}
addEventListener('hashchange',route);

/* Piring Isi Piringku (animasi + interaksi) */
var SEG=[
 {n:'Sayur',deg:120,c:'#2E8B57',t:'Sayur, sekitar 1/3 piring. Sumber vitamin, mineral, dan serat. Pilih sayur yang beragam warna.'},
 {n:'Buah',deg:60,c:'#D64545',t:'Buah, sekitar 1/6 piring. Sumber vitamin, mineral, dan serat. Pilih buah segar.'},
 {n:'Pokok',deg:120,c:'#B7791F',t:'Makanan pokok, sekitar 1/3 piring. Sumber karbohidrat untuk energi: nasi, kentang, singkong, jagung, roti.'},
 {n:'Lauk',deg:60,c:'#8A5A3B',t:'Lauk pauk, sekitar 1/6 piring. Sumber protein: ikan, telur, ayam, tempe, tahu, kacang-kacangan.'}
];
function pt(a,r){var x=a*Math.PI/180;return (150+r*Math.cos(x)).toFixed(1)+' '+(150+r*Math.sin(x)).toFixed(1);}
function mountPlate(svgId,infoId){
  var svg=$(svgId),info=$(infoId),a=-90,html='';
  SEG.forEach(function(s,i){
    var e=a+s.deg,big=s.deg>180?1:0,m=a+s.deg/2;
    html+='<path tabindex="0" role="button" data-i="'+i+'" aria-label="'+s.n+'" fill="'+s.c+'" d="M150 150L'+pt(a,140)+'A140 140 0 '+big+' 1 '+pt(e,140)+'Z"/>';
    html+='<text x="'+(150+85*Math.cos(m*Math.PI/180)).toFixed(1)+'" y="'+(155+85*Math.sin(m*Math.PI/180)).toFixed(1)+'">'+s.n+'</text>';
    a=e;
  });
  svg.innerHTML=html;
  function pick(p){
    svg.querySelectorAll('path').forEach(function(x){x.classList.remove('on')});
    p.classList.add('on'); info.textContent=SEG[p.dataset.i].t;
  }
  svg.querySelectorAll('path').forEach(function(p){
    p.addEventListener('click',function(){pick(p)});
    p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(p)}});
  });
}
mountPlate('#plate0','#info0'); mountPlate('#plate1','#info1');

/* Audio narasi (suara peramban; ganti dengan rekaman MP3 kelompok jika sudah ada) */
var NARASI='Gizi seimbang adalah susunan makanan sehari-hari yang jenis dan jumlah zat gizinya sesuai kebutuhan tubuh. Ingat Isi Piringku: setengah piring diisi sayur dan buah, setengah lainnya makanan pokok dan lauk pauk. Jangan lupa minum air putih, hidup bersih, dan tetap aktif bergerak.';
var speaking=false;
function stopSpeech(){ if('speechSynthesis' in window) speechSynthesis.cancel(); speaking=false; var b=$('#narasi'); if(b) b.textContent='▶ Dengarkan narasi'; }
$('#narasi').addEventListener('click',function(){
  if(!('speechSynthesis' in window)){ this.textContent='Audio tidak didukung peramban ini'; return; }
  if(speaking){ stopSpeech(); return; }
  var u=new SpeechSynthesisUtterance(NARASI); u.lang='id-ID';
  u.onend=stopSpeech; speechSynthesis.speak(u); speaking=true; this.textContent='■ Hentikan narasi';
});

/* Tab generik */
function tabs(el,items,onPick){
  el.innerHTML=items.map(function(x,i){return '<button class="tab" role="tab" type="button" aria-selected="'+(i===0)+'" data-i="'+i+'">'+x+'</button>'}).join('');
  el.addEventListener('click',function(e){
    var b=e.target.closest('.tab'); if(!b) return;
    el.querySelectorAll('.tab').forEach(function(t){t.setAttribute('aria-selected',t===b)});
    onPick(+b.dataset.i);
  });
  onPick(0);
}

/* Zat gizi */
var ZAT=[
 {n:'Karbohidrat',e:'🍚',f:'Sumber energi utama bagi tubuh.',c:['Nasi','Kentang','Singkong','Jagung','Roti']},
 {n:'Protein',e:'🥚',f:'Membantu pertumbuhan serta perbaikan sel dan otot.',c:['Telur','Ikan','Ayam','Tempe','Tahu','Kacang-kacangan']},
 {n:'Lemak',e:'🥑',f:'Cadangan energi dan membantu penyerapan beberapa vitamin. Cukup secukupnya.',c:['Alpukat','Kacang-kacangan','Ikan','Minyak (secukupnya)']},
 {n:'Vitamin',e:'🍊',f:'Membantu berbagai proses tubuh dan menjaga daya tahan.',c:['Jeruk','Wortel','Bayam','Pepaya','Tomat']},
 {n:'Mineral',e:'🥛',f:'Membantu pembentukan tulang dan gigi serta menjaga keseimbangan cairan.',c:['Susu','Ikan','Sayuran hijau','Tempe']},
 {n:'Air',e:'💧',f:'Menjaga cairan dan suhu tubuh. Acuan umum sekitar 8 gelas air putih per hari.',c:['Air putih','Buah berair','Sup bening']}
];
tabs($('#zatTabs'),ZAT.map(function(z){return z.e+' '+z.n}),function(i){
  var z=ZAT[i];
  $('#zatBox').innerHTML='<div class="big">'+pic([z.e,z.n])+'</div><h3>'+z.n+'</h3><p>'+z.f+'</p><div class="chips">'+z.c.map(function(c){return '<span class="chip">'+c+'</span>'}).join('')+'</div>';
});

/* Menu sehat */
var MENU={
 'Sarapan':[['Nasi, telur dadar sayur, pepaya','Pokok + lauk + sayur + buah'],['Roti gandum, telur rebus, tomat, jeruk','Pokok + lauk + sayur + buah'],['Bubur ayam dengan sayur, air putih','Pokok + lauk + sayur']],
 'Makan siang':[['Nasi, ikan panggang, tumis bayam, pisang','Lengkap satu piring'],['Nasi, tempe dan tahu bacem, sayur bening, semangka','Lauk nabati'],['Nasi, ayam bumbu kuning, lalapan, jeruk','Lengkap satu piring']],
 'Makan malam':[['Nasi, pepes ikan, sayur asem, pepaya','Lengkap satu piring'],['Kentang rebus, tumis tahu tempe, capcay','Pokok + lauk nabati + sayur'],['Nasi, telur balado, tumis kangkung, melon','Lengkap satu piring']],
 'Camilan':[['Buah potong','Buah'],['Kacang rebus','Protein nabati'],['Singkong rebus','Karbohidrat'],['Yogurt tawar dengan buah','Protein + buah']]
};
var MK=Object.keys(MENU);
tabs($('#menuTabs'),MK,function(i){
  $('#menuBox').innerHTML=MENU[MK[i]].map(function(m){return '<div class="card"><h3>'+m[0]+'</h3><p class="note">'+m[1]+'</p></div>'}).join('');
});

/* Video (YouTube Embed). Lengkapi nama kanal setelah dicek. */
var VID=[
 {id:'YJrSmEFxBcA',t:'Pentingnya sarapan pagi bagi kesehatan',b:'rBMQ_Ap-jzw'},
 {id:'Z_0ahUcuuHs',t:'Batasi gula, garam, dan lemak agar lebih sehat',b:''},
 {id:'SMj5QZEqVKA',t:'Ep.01 – Isi Piringku',b:''},
 {id:'RFFsLRsQaHY',t:'Manfaat air putih untuk kesehatan',b:'9P7ZEohjPvY'}
];
$('#vids').innerHTML=VID.map(function(v){
  return '<div class="vid card"><iframe loading="lazy" title="'+v.t+'" src="https://www.youtube-nocookie.com/embed/'+v.id+'" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><h3 style="margin-top:.6rem;font-size:1.05rem">'+v.t+'</h3><p>Sumber: <a href="https://www.youtube.com/watch?v='+v.id+'" target="_blank" rel="noopener">tonton di YouTube</a>'+(v.b?' · <a href="https://www.youtube.com/watch?v='+v.b+'" target="_blank" rel="noopener">video cadangan</a>':'')+'</p></div>';
}).join('');

/* Kuis */
var Q=[
 {q:'Manakah makanan yang menjadi sumber protein?',o:['Nasi','Telur','Gula','Minyak'],a:1,e:'Telur kaya protein. Nasi sumber karbohidrat, sedangkan gula dan minyak bukan sumber protein.'},
 {q:'Menurut Isi Piringku, setengah piring sebaiknya diisi…',o:['Nasi saja','Lauk pauk','Sayur dan buah','Camilan manis'],a:2,e:'Setengah piring diisi sayur dan buah, setengah lainnya makanan pokok dan lauk pauk.'},
 {q:'Fungsi utama karbohidrat bagi tubuh adalah…',o:['Sumber energi','Membentuk tulang','Mengganti air','Pewarna makanan'],a:0,e:'Karbohidrat adalah sumber energi utama, misalnya dari nasi, kentang, dan singkong.'},
 {q:'Mana yang termasuk sumber vitamin?',o:['Jeruk','Garam','Minyak goreng','Gula pasir'],a:0,e:'Jeruk, wortel, dan bayam adalah contoh sumber vitamin.'},
 {q:'Konsumsi apa yang sebaiknya dibatasi?',o:['Air putih','Sayur','Gula, garam, dan lemak berlebih','Buah segar'],a:2,e:'Gula, garam, dan lemak yang berlebihan meningkatkan risiko penyakit tidak menular.'},
 {q:'Acuan umum minum air putih per hari adalah sekitar…',o:['1 gelas','3 gelas','8 gelas','20 gelas'],a:2,e:'Acuan umum sekitar 8 gelas per hari. Kebutuhan tiap orang bisa berbeda.'},
 {q:'Sarapan yang baik sebaiknya…',o:['Hanya minuman manis','Beragam: pokok, lauk, sayur/buah','Dilewatkan agar hemat','Hanya gorengan'],a:1,e:'Sarapan yang beragam memberi energi dan zat gizi untuk memulai hari.'},
 {q:'Alpukat termasuk sumber…',o:['Lemak','Garam','Gula pasir','Pengawet'],a:0,e:'Alpukat dan kacang-kacangan adalah contoh sumber lemak yang dapat dikonsumsi secukupnya.'}
];
var qi=0,score=0;
function showQ(){
  var q=Q[qi],box=$('#quiz');
  box.innerHTML='<div class="note">Soal '+(qi+1)+' dari '+Q.length+' · Skor '+score+'</div><div class="bar"><i style="width:'+(qi/Q.length*100)+'%"></i></div><h3>'+q.q+'</h3>'+
    q.o.map(function(o,i){return '<button class="opt" type="button" data-i="'+i+'">'+String.fromCharCode(65+i)+'. '+o+'</button>'}).join('')+'<div id="fb"></div>';
  box.querySelectorAll('.opt').forEach(function(b){b.addEventListener('click',function(){answer(+b.dataset.i)})});
}
function answer(i){
  var q=Q[qi],ok=i===q.a;
  if(ok){score++;burst(document.querySelectorAll('.opt')[i],8);}
  document.querySelectorAll('.opt').forEach(function(b,k){b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('no')});
  $('#fb').innerHTML='<p><b>'+(ok?'Benar!':'Kurang tepat.')+'</b> '+q.e+'</p><button class="btn" id="next" type="button">'+(qi<Q.length-1?'Soal berikutnya':'Lihat skor')+'</button>';
  $('#next').addEventListener('click',function(){qi++;qi<Q.length?showQ():showEnd()});
  $('#next').focus();
}
function showEnd(){
  var pct=Math.round(score/Q.length*100),msg=pct>=75?'Hebat! Pemahaman gizimu sudah baik.':pct>=50?'Lumayan. Baca ulang materinya untuk hasil lebih baik.':'Ayo pelajari lagi materi Gizi Seimbang dan Zat Gizi.';
  $('#quiz').innerHTML='<div class="bar"><i style="width:100%"></i></div><div class="score">'+score+' / '+Q.length+'</div><p>'+msg+'</p><button class="btn" id="again" type="button">Ulangi kuis</button> <a class="btn alt" href="#beranda">Kembali ke Beranda</a>';
  $('#again').addEventListener('click',function(){qi=0;score=0;showQ()});
}
/* Efek percikan */
function burst(el,n){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var r=el.getBoundingClientRect(),E=['✨','🥦','🍊','⭐','🥕','💚'];
  for(var i=0;i<n;i++){
    var s=document.createElement('span'),a=Math.random()*6.28,d=60+Math.random()*80;
    s.className='spark'; s.textContent=E[i%E.length];
    s.style.left=(r.left+r.width/2)+'px'; s.style.top=(r.top+r.height/2)+'px';
    s.style.setProperty('--x',Math.cos(a)*d+'px'); s.style.setProperty('--y',(Math.sin(a)*d-30)+'px');
    document.body.appendChild(s); setTimeout(function(x){x.remove()},950,s);
  }
}

/* Foto makanan: letakkan assets/images/<nama>.jpg; jika belum ada, otomatis tampil emoji */
function pic(f){ return '<img src="assets/images/'+f[1].toLowerCase()+'.jpg" alt="'+f[1]+'" onerror="this.outerHTML=\''+f[0]+'\'">'; }

/* Susun Piringku: 6 slot = sayur 2, buah 1, pokok 2, lauk 1 */
var FOODS=[['🍚','Nasi','p'],['🥔','Kentang','p'],['🍞','Roti','p'],['🥬','Bayam','s'],['🥕','Wortel','s'],['🥦','Brokoli','s'],['🍊','Jeruk','b'],['🍌','Pisang','b'],['🍉','Semangka','b'],['🥚','Telur','l'],['🐟','Ikan','l'],['🍗','Ayam','l'],['🍟','Gorengan','x'],['🍬','Permen','x']];
var plate=[];
function judge(){
  var c={p:0,s:0,b:0,l:0,x:0},t=[];
  plate.forEach(function(f){c[f[2]]++});
  if(c.x>0) return 'Ada '+c.x+' makanan yang perlu dibatasi (gula, garam, atau lemak berlebih). Ganti dengan sayur, buah, atau lauk, ya.';
  if(c.s===2&&c.b===1&&c.p===2&&c.l===1){ burst($('#board'),14); return '⭐ Piringmu seimbang! Setengah piring sayur dan buah, setengahnya lagi makanan pokok dan lauk.'; }
  if(c.s+c.b<3) t.push('tambah sayur atau buah'); if(c.s+c.b>3) t.push('kurangi sayur atau buah');
  if(c.p<2) t.push('tambah makanan pokok'); if(c.p>2) t.push('kurangi makanan pokok');
  if(c.l<1) t.push('tambah lauk'); if(c.l>1) t.push('kurangi lauk');
  if(!t.length) t.push('atur sayur 2 dan buah 1 supaya lebih beragam');
  return 'Hampir! Coba '+t.join(', ')+'.';
}
function drawPlate(){
  var h='';
  for(var i=0;i<6;i++){var f=plate[i]; h+='<button class="slot'+(f?' full':'')+'" type="button" data-i="'+i+'" aria-label="'+(f?'Keluarkan '+f[1]:'Slot kosong')+'">'+(f?pic(f):'')+'</button>';}
  $('#board').innerHTML=h;
  $('#gameMsg').textContent=plate.length<6?'Isi '+(6-plate.length)+' slot lagi.':judge();
}
$('#foods').innerHTML=FOODS.map(function(f,i){return '<button class="food" type="button" data-i="'+i+'"><span>'+pic(f)+'</span>'+f[1]+'</button>'}).join('');
$('#foods').addEventListener('click',function(e){
  var b=e.target.closest('.food'); if(!b) return;
  if(plate.length<6){ plate.push(FOODS[+b.dataset.i]); drawPlate(); } else { $('#gameMsg').textContent='Piring penuh. Ketuk makanan di piring untuk mengeluarkannya.'; }
});
$('#board').addEventListener('click',function(e){
  var b=e.target.closest('.slot'); if(!b||!plate[+b.dataset.i]) return;
  plate.splice(+b.dataset.i,1); drawPlate();
});
$('#resetPlate').addEventListener('click',function(){plate=[];drawPlate()});
drawPlate();

/* Pelacak air putih */
var gl=0,gh='';
for(var k=0;k<8;k++) gh+='<button class="gl" type="button" data-k="'+k+'" aria-label="Gelas '+(k+1)+'"><i></i></button>';
$('#glasses').innerHTML=gh;
function drawGl(){
  document.querySelectorAll('.gl').forEach(function(g,k){g.classList.toggle('on',k<gl)});
  $('#glCount').textContent=gl+' dari 8 gelas'+(gl===8?'. Target tercapai! 💧':'');
}
$('#glasses').addEventListener('click',function(e){
  var g=e.target.closest('.gl'); if(!g) return;
  var k=+g.dataset.k; gl=(k+1===gl)?k:k+1; drawGl();
  if(gl===8) burst(g,10);
});
drawGl();

showQ(); route();
