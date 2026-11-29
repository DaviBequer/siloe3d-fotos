window.__anunciar = async (P) => {
// roteiro de 1 anúncio na Central do Vendedor (rodar em /portal/product/new). P = parâmetros.
const S=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=20000)=>{for(let k=0;k<ms/250;k++){const v=f();if(v)return v;await S(250);}throw new Error('tempo: '+f);};
const set=(i,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;i.focus();s.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.dispatchEvent(new Event('blur',{bubbles:true}));i.blur();};
const leaf=(txt,root=document)=>[...root.querySelectorAll('*')].find(e=>e.childElementCount===0&&e.textContent.trim()===txt&&e.offsetParent);
const boxes=()=>[...document.querySelectorAll('.shopee-image-manager__itembox')].filter(e=>e.offsetParent&&e.querySelector('.shopee-image-manager__image'));
const log=[];
// 1. fotos e nome
const fin=await until(()=>[...document.querySelectorAll('input[type=file]')].find(i=>/image/.test(i.accept)));
await S(1500);
const dt=new DataTransfer();
for(const n of P.fotos){const b=await(await fetch('https://raw.githubusercontent.com/DaviBequer/siloe3d-fotos/main/'+n+'.jpg')).blob();dt.items.add(new File([b],n+'.jpg',{type:'image/jpeg'}));}
fin.files=dt.files;fin.dispatchEvent(new Event('change',{bubbles:true}));
await until(()=>boxes().length>=P.fotos.length);
await S(2500);
while(boxes().length>P.fotos.length){const b=boxes();b[b.length-1].querySelector('.shopee-image-manager__tools span:last-child').click();await S(500);}
log.push('fotos '+boxes().length);
set([...document.querySelectorAll('input')].find(i=>/Nome da marca/.test(i.placeholder)),P.titulo);
await S(800);
[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Next Step').click();
await until(()=>document.querySelector('.ql-container')||/selecione a categoria/.test(document.body.innerText));
await S(1500);
if(!document.querySelector('.ql-container')){const c=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&e.textContent.trim()==='Casa e Decoração > Artigos de Cozinha > Assadeiras e Decorações'&&e.offsetParent);c.click();await until(()=>document.querySelector('.ql-container'));}
await S(2500);
log.push((document.body.innerText.match(/Categoria\n([^\n]+)/)||[,'?'])[1]);
// 2. descrição e marca
document.querySelector('.ql-container').__quill.setText(P.desc);
await S(1500);
{const row=leaf('Marca').closest('.edit-row, .grid-item, [class*=attribute]');row.querySelector('.eds-selector, [class*=selector], input').click();await S(800);leaf('Sem marca').click();await S(500);}
// 3. variações P/M/G
const tem=()=>/Variação1/.test(document.body.innerText);
if(!tem()){leaf('Habilitar Variações')?.click();await S(800);}
await S(1500);
const sec=()=>leaf('Variações').closest('.product-detail-panel, section, [class*=panel]')||document.body;
// apaga variações que não são Tamanho (a Shopee às vezes inventa "Cor")
for(let k=0;k<3;k++){
  const nomes=[...sec().querySelectorAll('input')].filter(i=>i.offsetParent&&i.placeholder==='Digite ou Selecione');
  const ruim=nomes.find(i=>i.value&&i.value!=='Tamanho');
  if(!ruim)break;
  ruim.closest('.variation-edit-item-content').querySelector('.variation-delete-btn').click();
  await S(800);
}
let nomes=[...sec().querySelectorAll('input')].filter(i=>i.offsetParent&&i.placeholder==='Digite ou Selecione');
if(nomes[0]&&!nomes[0].value){set(nomes[0],'Tamanho');await S(500);}
const opIns=()=>[...sec().querySelectorAll('input')].filter(i=>i.offsetParent&&(i.placeholder==='Ex. Vermelho, etc'||i.placeholder==='Inserir')&&!/Adicionar/.test(i.placeholder));
const want=['P (6 cm)','M (8 cm)','G (10 cm)'].map((v,k)=>P.opcoes?P.opcoes[k]:v);
for(const v of want){if(!opIns().some(i=>i.value===v)){const e=opIns().find(i=>!i.value);if(e){set(e,v);await S(700);}}}
log.push('opções '+opIns().map(i=>i.value).filter(Boolean).join('/'));
await S(1000);
{const tb=document.querySelector('.variation-model-table-container');const vis=[...tb.querySelectorAll('input')].filter(i=>i.offsetParent);
 const xs=[...new Set(vis.map(i=>Math.round(i.getBoundingClientRect().left)))].sort((a,b)=>a-b);
 const col=x=>vis.filter(i=>Math.round(i.getBoundingClientRect().left)===x).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
 const pr=col(xs[0]),st=col(xs[1]);
 for(let k=0;k<pr.length;k++){set(pr[k],P.precos[k]);await S(150);set(st[k],'10');await S(150);}
 log.push('preços '+pr.map((p,k)=>p.value+'/'+st[k].value).join(' '));}
// 4. envio, Correios e condição
{const h=[...document.querySelectorAll('div,section')].find(e=>e.firstElementChild&&e.firstElementChild.textContent.trim()==='Envio'&&e.querySelector('input'));
 const ins=[...h.querySelectorAll('input')].filter(i=>i.type!=='checkbox'&&i.offsetParent);
 P.envio.forEach((v,k)=>set(ins[k],v));await S(2000);
 let sw=null;
 for(let k=0;k<16;k++){const row=[...h.querySelectorAll('*')].find(e=>/Correios/.test(e.textContent)&&e.querySelectorAll('.eds-switch').length===1&&e.textContent.length<200);
  sw=row&&row.querySelector('.eds-switch');
  if(sw&&/eds-switch--open/.test(sw.className))break;
  if(sw&&!/disabled/.test(sw.className))sw.click();
  await S(800);}
 await S(800);log.push('correios '+(sw?sw.className:'?'));}
{const row=leaf('Condição').closest('.edit-row, .grid-item, [class*=row]');row.querySelector('.eds-selector, [class*=selector], input').click();await S(700);leaf('Novo').click();await S(500);}
// 5. publicar
if(P.publicar){[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Salvar e Publicar').click();
 let r='?';for(let k=0;k<40;k++){await S(500);const t=document.body.innerText;if(/Publicado com Sucesso/.test(t)||/product\/list/.test(location.href)){r='PUBLICADO';break;}const m=t.match(/Não é possível salvar[^\n]*/);if(m&&k>6){r=m[0];break;}}
 log.push(r);}
return log.join(' | ');
};
window.__desc=(nome,sobre)=>`Cortador de biscoito ${nome} com carimbo, impresso em 3D pela Siloé 3D.
${sobre}

O QUE VEM
- 1 cortador (branco): corta a massa no formato
- 1 carimbo (preto): marca o desenho em relevo na massa
- 1 pegador: encaixa atrás do carimbo para pressionar

TAMANHOS (escolha na variação)
- P: biscoito de 6 cm
- M: biscoito de 8 cm
- G: biscoito de 10 cm

COMO USAR
1. Abra a massa com uns 5 mm de espessura e corte com o cortador.
2. Encaixe o pegador no carimbo e pressione de leve sobre o biscoito.
3. Leve ao forno normalmente.
Dica: polvilhe farinha no carimbo antes de cada uso para a massa não grudar.

CUIDADOS
- Lavar à mão com água morna e detergente neutro.
- Não usar na lava-louças nem deixar no sol ou perto do forno quente (o plástico pode deformar).

Serve para biscoito, cookie, pasta americana, biscuit e massinha.
Impresso sob encomenda e conferido à mão antes do envio.

Siloé 3D — feito camada por camada.`;
window.__rodar=async(k,publicar=true)=>{const D=await(await fetch('https://raw.githubusercontent.com/DaviBequer/siloe3d-fotos/main/produtos.json?'+Date.now())).json();const d=D[k];
 try{return k+': '+await window.__anunciar({fotos:d.fotos,titulo:d.titulo,desc:window.__desc(d.nome,d.sobre),precos:['14,90','16,90','19,90'],envio:['0,1','15','15','5'],publicar});}catch(e){return k+': ERRO '+e.message;}};
