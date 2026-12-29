
const $=id=>document.getElementById(id), tool=document.body.dataset.tool;
const status=(s)=>$('status').textContent=s;
const output=(s)=>$('output').textContent=s;
const download=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
const readFile=async f=>new Uint8Array(await f.arrayBuffer());
const nums=s=>(s.match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
const parseRanges=s=>{let a=[];for(const p of s.split(',')){let m=p.trim().match(/^(\d+)(?:-(\d+))?$/);if(!m)throw Error('Intervalo inválido. Exemplo: 1,3,5-7');let x=+m[1],y=+(m[2]||m[1]);if(x<1||y<x)throw Error('Intervalo inválido');for(let i=x;i<=y;i++)a.push(i-1)}return [...new Set(a)]};
function fileInput(){return $('file')?.files?.[0]||null}
function canvasImage(file,cb){const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);URL.revokeObjectURL(u);cb(c,x)};im.onerror=()=>status('Não foi possível abrir a imagem.');im.src=u}
function canvasDownload(c,name='imagem.png',type='image/png'){c.toBlob(b=>{if(!b){status('Não foi possível criar o ficheiro.');return}download(name,b)},type,.92)}
async function pdfLib(){if(!window.PDFLib)throw Error('A biblioteca PDF não carregou. Verifica a ligação à internet.');return PDFLib}
async function run(){
 try{
 const t=$('text')?.value||'', f=fileInput(), v=id=>$(id)?.value||'';
 switch(tool){
 // TEXT
 case 'ordenar-linhas': output(t.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base'})).join('\n'));break;
 case 'remover-linhas-duplicadas': output([...new Set(t.split(/\r?\n/))].join('\n'));break;
 case 'inverter-texto': output([...t].reverse().join(''));break;
 case 'inverter-palavras': output(t.trim().split(/\s+/).reverse().join(' '));break;
 case 'contador-linhas': output('Linhas: '+(t===''?0:t.split(/\r?\n/).length));break;
 case 'numerar-linhas': output(t.split(/\r?\n/).map((x,i)=>(i+1)+'. '+x).join('\n'));break;
 case 'remover-linhas-vazias': output(t.split(/\r?\n/).filter(x=>x.trim()).join('\n'));break;
 case 'localizar-substituir': output(t.split(v('find')).join(v('replace')));break;
 case 'gerador-slug': output(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));break;
 case 'url-encode-decode': output(v('mode')==='decode'?decodeURIComponent(t):encodeURIComponent(t));break;
 case 'html-entities': output(v('mode')==='decode'?new DOMParser().parseFromString(t,'text/html').documentElement.textContent:t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'));break;
 case 'markdown-preview': $('output').innerHTML=t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\*\*(.*?)\*\*/g,'<b>$1</b>').replace(/\*(.*?)\*/g,'<i>$1</i>').replace(/\n/g,'<br>');break;
 // MATH
 case 'calculadora-cientifica': {if(!/^[0-9+\-*/().,%\s^a-zA-Z]+$/.test(t))throw Error('Expressão contém caracteres não permitidos.');let expr=t.replace(/\^/g,'**').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');if(!/^[0-9+\-*/().,\s*]+$/.test(expr))throw Error('Usa apenas números e operadores básicos.');output(String(Function('"use strict";return ('+expr+')')()));break}
 case 'calculadora-media': {let a=nums(t);if(!a.length)throw Error('Insere números.');output('Média: '+a.reduce((x,y)=>x+y,0)/a.length);break}
 case 'mediana-moda': {let a=nums(t).sort((x,y)=>x-y);if(!a.length)throw Error('Insere números.');let mid=Math.floor(a.length/2),med=a.length%2?a[mid]:(a[mid-1]+a[mid])/2,counts=new Map();a.forEach(x=>counts.set(x,(counts.get(x)||0)+1));let max=Math.max(...counts.values());output('Mediana: '+med+'\nModa: '+(max===1?'Sem moda':[...counts].filter(x=>x[1]===max).map(x=>x[0]).join(', ')));break}
 case 'desvio-padrao': {let a=nums(t);if(!a.length)throw Error('Insere números.');let m=a.reduce((x,y)=>x+y,0)/a.length;output('Desvio padrão populacional: '+Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length));break}
 case 'calculadora-fracoes': {let a=+v('a'),b=+v('b'),c=+v('c'),d=+v('d'),op=v('op');if(!b||!d)throw Error('Os denominadores não podem ser zero.');let n,den;if(op==='+'){n=a*d+c*b;den=b*d}else if(op==='-'){n=a*d-c*b;den=b*d}else if(op==='×'){n=a*c;den=b*d}else{if(!c)throw Error('Divisão por zero.');n=a*d;den=b*c}let g=(x,y)=>y?g(y,x%y):Math.abs(x);let z=g(n,den);output((n/z)+'/'+(den/z));break}
 case 'mdc-mmc': {let a=Math.abs(parseInt(v('a'))),b=Math.abs(parseInt(v('b')));if(!a||!b)throw Error('Insere dois inteiros diferentes de zero.');let g=(x,y)=>y?g(y,x%y):x;let d=g(a,b);output('MDC: '+d+'\nMMC: '+(a/d*b));break}
 case 'numeros-primos': {let n=Number(t);if(!Number.isInteger(n)||n<0)throw Error('Insere um inteiro não negativo.');let p=n>=2;for(let i=2;i<=Math.sqrt(n)&&p;i++)if(n%i===0)p=false;output(n+(p?' é primo.':' não é primo.'));break}
 case 'bases-numericas': {let n=parseInt(t,parseInt(v('from')));if(Number.isNaN(n))throw Error('Número inválido para a base de origem.');output(n.toString(parseInt(v('to'))).toUpperCase());break}
 case 'equacao-quadratica': {let a=+v('a'),b=+v('b'),c=+v('c');if(!a)throw Error('O coeficiente a não pode ser zero.');let d=b*b-4*a*c;if(d<0)output('Não existem raízes reais. Discriminante: '+d);else output('x₁ = '+((-b+Math.sqrt(d))/(2*a))+'\nx₂ = '+((-b-Math.sqrt(d))/(2*a)));break}
 case 'calculadora-proporcoes': {let a=+v('a'),b=+v('b'),c=+v('c');if(!b)throw Error('b não pode ser zero.');output('x = '+(c*b/a));break}
 // DEVELOPER
 case 'formatador-json': case 'minificador-json': {let j=JSON.parse(t);output(tool==='formatador-json'?JSON.stringify(j,null,2):JSON.stringify(j));break}
 case 'formatador-html': case 'formatador-css': case 'formatador-javascript': {let s=t.replace(/>\s*</g,'><').replace(/;\s*/g,';\n').replace(/\{\s*/g,'{\n').replace(/\}\s*/g,'\n}\n');let depth=0;output(s.split('\n').map(line=>{let z=line.trim();if(z.startsWith('}'))depth=Math.max(0,depth-1);let r='  '.repeat(depth)+z;if(z.endsWith('{'))depth++;return r}).join('\n'));break}
 case 'testador-regex': {let re=new RegExp(v('pattern'),v('flags'));let m=[...t.matchAll(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'))];output(m.length?m.map(x=>`Encontrado: "${x[0]}" (posição ${x.index})`).join('\n'):'Nenhuma correspondência.');break}
 case 'gerador-uuid': output(Array.from({length:Math.min(100,Math.max(1,+v('count')||1))},()=>crypto.randomUUID()).join('\n'));break;
 case 'hash-sha256': {let d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));output([...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join(''));break}
 case 'conversor-cores': {let h=v('hex').replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))throw Error('HEX inválido. Exemplo: #16a34a');let r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16),mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,d=mx-mn,hh=0,ss=0,ll=(mx+mn)/2;if(d){ss=d/(1-Math.abs(2*ll-1));switch(mx){case r/255:hh=((g-b)/255/d)%6;break;case g/255:hh=(b-r)/255/d+2;break;default:hh=(r-g)/255/d+4}hh*=60;if(hh<0)hh+=360}output(`HEX: #${h.toUpperCase()}\nRGB: ${r}, ${g}, ${b}\nHSL: ${Math.round(hh)}°, ${Math.round(ss*100)}%, ${Math.round(ll*100)}%`);break}
 case 'conversor-timestamp': {if(v('mode')==='date'){let d=new Date(Number(t)*1000);if(isNaN(d))throw Error('Timestamp inválido.');output(d.toISOString())}else output(String(Math.floor(new Date(t).getTime()/1000)));break}
 case 'base64-texto': output(v('mode')==='decode'?decodeURIComponent(escape(atob(t.trim()))):btoa(unescape(encodeURIComponent(t))));break;
 case 'validador-html': {let p=new DOMParser().parseFromString(t,'text/html');let errs=[];if(!t.trim())errs.push('Documento vazio.');if(!/<html[\s>]/i.test(t))errs.push('Elemento <html> não encontrado.');if(!/<head[\s>]/i.test(t))errs.push('Elemento <head> não encontrado.');if(!/<body[\s>]/i.test(t))errs.push('Elemento <body> não encontrado.');output(errs.length?errs.join('\n'):'Estrutura básica encontrada. Verificação não substitui um validador HTML completo.');break}
 // FILES
 case 'visualizador-csv': case 'csv-json': {if(!f)throw Error('Escolhe um ficheiro CSV.');let s=await f.text(),rows=s.trim().split(/\r?\n/).map(x=>x.split(','));if(tool==='csv-json'){let h=rows.shift();let j=rows.map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]??''])));output(JSON.stringify(j,null,2))}else{let table=document.createElement('table');table.style.width='100%';rows.slice(0,100).forEach((r,i)=>{let tr=table.insertRow();r.forEach(c=>{let cell=tr.insertCell();cell.textContent=c;cell.style.border='1px solid #ddd';cell.style.padding='6px';if(i===0)cell.style.fontWeight='bold'})});$('output').replaceChildren(table)}break}
 case 'json-csv': {let a=JSON.parse(t);if(!Array.isArray(a)||!a.length)throw Error('Insere uma lista JSON de objetos.');let keys=[...new Set(a.flatMap(x=>Object.keys(x)))];let csv=[keys.join(','),...a.map(o=>keys.map(k=>JSON.stringify(o[k]??'')).join(','))].join('\n');output(csv);break}
 case 'validador-xml': {let p=new DOMParser().parseFromString(t,'application/xml'),e=p.querySelector('parsererror');output(e?'XML inválido: '+e.textContent:'XML válido.');break}
 case 'info-ficheiros': case 'hash-ficheiros': case 'ficheiro-base64': {if(!f)throw Error('Escolhe um ficheiro.');if(tool==='info-ficheiros')output(`Nome: ${f.name}\nTipo: ${f.type||'desconhecido'}\nTamanho: ${f.size.toLocaleString()} bytes\nÚltima alteração: ${new Date(f.lastModified).toLocaleString()}`);else if(tool==='hash-ficheiros'){let d=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());output([...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join(''))}else{let b=await f.arrayBuffer();let bytes=new Uint8Array(b),bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode(...bytes.subarray(i,i+0x8000));output(btoa(bin))}break}
 case 'zip-ficheiros': {if(!window.JSZip)throw Error('JSZip não carregou. É necessária ligação à internet.');let z=new JSZip();if(f){let zip=await JSZip.loadAsync(f);for(let name of Object.keys(zip.files)){if(!zip.files[name].dir){let blob=await zip.files[name].async('blob');download(name,blob)}}status('Extração iniciada.')}else{let files=$('files').files;if(!files.length)throw Error('Seleciona ficheiros para criar ZIP.');for(let x of files)z.file(x.name,x);download('ficheiros.zip',await z.generateAsync({type:'blob'}))}break}
 // IMAGE
 case 'metadados-imagem': {if(!f)throw Error('Escolhe uma imagem.');let u=URL.createObjectURL(f),im=new Image();im.onload=()=>{output(`Nome: ${f.name}\nFormato: ${f.type}\nTamanho: ${f.size} bytes\nDimensões: ${im.naturalWidth} × ${im.naturalHeight} px`);URL.revokeObjectURL(u)};im.src=u;break}
 case 'cortar-imagens': case 'rodar-imagens': case 'espelhar-imagens': case 'preto-e-branco': case 'brilho-contraste': case 'desfocar-imagem': case 'texto-em-imagem': case 'marca-de-agua-imagem': case 'paleta-imagem': case 'identificar-cores': case 'criar-favicon': {
 if(!f)throw Error('Escolhe uma imagem.');canvasImage(f,(c,x)=>{let w=c.width,h=c.height;
 if(tool==='cortar-imagens'){let px=Math.max(1,Math.min(100,+v('crop')||80))/100,n=document.createElement('canvas');n.width=Math.round(w*px);n.height=Math.round(h*px);n.getContext('2d').drawImage(c,(w-n.width)/2,(h-n.height)/2,n.width,n.height,0,0,n.width,n.height);c=n}
 if(tool==='rodar-imagens'){let deg=+(v('rotate')||90),n=document.createElement('canvas'),swap=deg%180!==0;n.width=swap?h:w;n.height=swap?w:h;let q=n.getContext('2d');q.translate(n.width/2,n.height/2);q.rotate(deg*Math.PI/180);q.drawImage(c,-w/2,-h/2);c=n}
 if(tool==='espelhar-imagens'){x.translate(v('axis')==='vertical'?0:w,v('axis')==='vertical'?h:0);x.scale(v('axis')==='vertical'?1:-1,v('axis')==='vertical'?-1:1);x.drawImage(c,0,0)}
 if(tool==='preto-e-branco'||tool==='brilho-contraste'){let im=x.getImageData(0,0,w,h),d=im.data,br=+(v('brightness')||0),co=+(v('contrast')||0),fac=(259*(co+255))/(255*(259-co));for(let i=0;i<d.length;i+=4){if(tool==='preto-e-branco'){let z=.299*d[i]+.587*d[i+1]+.114*d[i+2];d[i]=d[i+1]=d[i+2]=z}else{d[i]=fac*(d[i]-128)+128+br;d[i+1]=fac*(d[i+1]-128)+128+br;d[i+2]=fac*(d[i+2]-128)+128+br}}x.putImageData(im,0,0)}
 if(tool==='desfocar-imagem'){x.filter=`blur(${Math.max(1,+v('blur')||4)}px)`;x.drawImage(c,0,0)}
 if(tool==='texto-em-imagem'||tool==='marca-de-agua-imagem'){let s=v('caption')||'FreeToolBox';x.font=`bold ${Math.max(16,+v('fontsize')||32)}px Arial`;x.fillStyle=tool==='marca-de-agua-imagem'?'rgba(255,255,255,.65)':'#ffffff';x.strokeStyle='#111';x.lineWidth=2;x.strokeText(s,20,h-25);x.fillText(s,20,h-25)}
 if(tool==='paleta-imagem'||tool==='identificar-cores'){let d=x.getImageData(0,0,w,h).data,counts={};for(let i=0;i<d.length;i+=Math.max(4,Math.floor(d.length/4000/4)*4)){let r=Math.round(d[i]/32)*32,g=Math.round(d[i+1]/32)*32,b=Math.round(d[i+2]/32)*32,k=[r,g,b].join(',');counts[k]=(counts[k]||0)+1}let sorted=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,tool==='paleta-imagem'?8:1);output(sorted.map(([k])=>{let [r,g,b]=k.split(',').map(Number);return `RGB(${r}, ${g}, ${b})  #${[r,g,b].map(z=>Math.min(255,z).toString(16).padStart(2,'0')).join('').toUpperCase()}`}).join('\n'));return}
 if(tool==='criar-favicon'){let n=document.createElement('canvas');n.width=n.height=256;n.getContext('2d').drawImage(c,0,0,256,256);c=n}
 let typ=v('format')==='jpeg'?'image/jpeg':'image/png';canvasDownload(c,tool+'.'+(typ==='image/jpeg'?'jpg':'png'),typ);status('Imagem processada e transferência iniciada.');
 });break}
 // PDF
 case 'eliminar-paginas-pdf': case 'reordenar-paginas-pdf': case 'duplicar-paginas-pdf': case 'extrair-paginas-pdf': case 'numerar-paginas-pdf': case 'marca-agua-pdf': case 'assinar-pdf': case 'anotar-pdf': case 'adicionar-texto-pdf': case 'inserir-imagem-pdf': case 'cortar-margens-pdf': case 'metadados-pdf': {
 if(!f)throw Error('Escolhe um PDF.');let L=await pdfLib(),bytes=await readFile(f),doc=await L.PDFDocument.load(bytes),count=doc.getPageCount();
 if(tool==='metadados-pdf'){output(`Páginas: ${count}\nTítulo: ${doc.getTitle()||'Não definido'}\nAutor: ${doc.getAuthor()||'Não definido'}\nAssunto: ${doc.getSubject()||'Não definido'}\nCriador: ${doc.getCreator()||'Não definido'}`);break}
 if(tool==='eliminar-paginas-pdf'||tool==='extrair-paginas-pdf'||tool==='reordenar-paginas-pdf'||tool==='duplicar-paginas-pdf'){let ids=parseRanges(v('pages'));let final=tool==='eliminar-paginas-pdf'?Array.from({length:count},(_,i)=>i).filter(i=>!ids.includes(i)):ids;if(tool==='reordenar-paginas-pdf'&&ids.length!==count)throw Error('Indica todas as páginas na nova sequência.');let out=await L.PDFDocument.create();for(let i of final){if(i>=count)throw Error('Número de página fora do documento.');let [p]=await out.copyPages(doc,[i]);out.addPage(p)}download('pdf-processado.pdf',new Blob([await out.save()],{type:'application/pdf'}));break}
 if(tool==='numerar-paginas-pdf'||tool==='marca-agua-pdf'||tool==='anotar-pdf'||tool==='adicionar-texto-pdf'){let font=await doc.embedFont(L.StandardFonts.Helvetica);doc.getPages().forEach((p,i)=>{let {width,height}=p.getSize(),s=tool==='numerar-paginas-pdf'?`${i+1} / ${count}`:v('caption')||'FreeToolBox';p.drawText(s,{x:tool==='numerar-paginas-pdf'?width-65:35,y:tool==='numerar-paginas-pdf'?20:height-45,size:tool==='numerar-paginas-pdf'?10:16,font,color:L.rgb(.35,.35,.35),opacity:.65})});download('pdf-anotado.pdf',new Blob([await doc.save()],{type:'application/pdf'}));break}
 if(tool==='cortar-margens-pdf'){let m=Math.max(0,+v('margin')||20);doc.getPages().forEach(p=>{let {width,height}=p.getSize();p.setCropBox(m,m,Math.max(1,width-2*m),Math.max(1,height-2*m))});download('pdf-cortado.pdf',new Blob([await doc.save()],{type:'application/pdf'}));break}
 if(tool==='inserir-imagem-pdf'){let imf=$('imagefile').files[0];if(!imf)throw Error('Seleciona também a imagem.');let ib=await readFile(imf),img=imf.type==='image/png'?await doc.embedPng(ib):await doc.embedJpg(ib),p=doc.getPages()[Math.max(0,(+v('page')||1)-1)];if(!p)throw Error('Página inválida.');p.drawImage(img,{x:30,y:30,width:Math.min(img.width,180),height:Math.min(img.height,120)});download('pdf-com-imagem.pdf',new Blob([await doc.save()],{type:'application/pdf'}));break}
 if(tool==='assinar-pdf'){throw Error('Esta página prepara uma assinatura PNG no modo de desenho. Usa a opção “Desenhar assinatura” e guarda-a; a incorporação direta no PDF ainda não está disponível nesta versão.')}
 break}
 // utilities
 case 'diferenca-datas': {let a=new Date(v('date1')),b=new Date(v('date2'));if(isNaN(a)||isNaN(b))throw Error('Escolhe as duas datas.');let ms=Math.abs(b-a),days=Math.floor(ms/86400000);output(`Diferença: ${days} dias\nAproximadamente: ${(days/365.2425).toFixed(2)} anos`);break}
 case 'calculadora-idade': {let a=new Date(v('birth')),b=new Date();if(isNaN(a))throw Error('Escolhe a data de nascimento.');let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0)m--;if(m<0){y--;m+=12}output(`Idade: ${y} anos e ${m} meses`);break}
 case 'temporizador-regressivo': {let s=Math.max(1,+v('seconds')||60);output('Tempo restante: '+s+' segundos');let end=Date.now()+s*1000;let timer=setInterval(()=>{let r=Math.max(0,Math.ceil((end-Date.now())/1000));output('Tempo restante: '+r+' segundos');if(!r){clearInterval(timer);status('Tempo terminado!')}},250);break}
 case 'relogio-mundial': {let zones=['Africa/Luanda','Europe/Lisbon','Europe/London','America/New_York','America/Sao_Paulo','Asia/Dubai','Asia/Tokyo'];output(zones.map(z=>z+': '+new Intl.DateTimeFormat('pt-PT',{dateStyle:'medium',timeStyle:'medium',timeZone:z}).format(new Date())).join('\n'));break}
 default: throw Error('Ferramenta ainda não configurada.');
 }
 status('Concluído.');
 }catch(e){status('Erro: '+e.message)}
}
$('run').addEventListener('click',run);
$('download').addEventListener('click',()=>download((tool||'resultado')+'.txt',new Blob([$('output').innerText],{type:'text/plain;charset=utf-8'})));
