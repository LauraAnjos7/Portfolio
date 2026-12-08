var KEY='organizador-v2',S={events:[],bills:[],notes:[],paid:{}};
try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);for(var k in o)S[k]=o[k]}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function p2(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function dim(y,m){return new Date(y,m+1,0).getDate()}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function brl(v){return Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function $(i){return document.getElementById(i)}
function fd(ds,o){var a=ds.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]).toLocaleDateString('pt-BR',o)}
var TABS=[['cal','Calendário'],['ev','Eventos'],['bills','Contas'],['notes','Notas']];
var today=new Date(),tab='cal',view=new Date(today.getFullYear(),today.getMonth(),1),bview=new Date(view),sel=iso(today),evDate=sel,openNote=null;
function evsOn(ds){return S.events.filter(function(e){return e.date===ds}).sort(function(a,b){return (a.time||'').localeCompare(b.time||'')})}
function billsIn(y,m){
  var ym=y+'-'+p2(m+1),out=[];
  S.bills.forEach(function(b){
    var bm=b.date?b.date.slice(0,7):b.month;
    if(bm===ym||(b.rec&&bm<ym))out.push({b:b,day:b.date?Math.min(+b.date.slice(8),dim(y,m)):0,key:b.id+'|'+ym});
  });
  return out.sort(function(a,b){return (a.day||99)-(b.day||99)});
}
function billsOn(ds){var a=ds.split('-').map(Number);return billsIn(a[0],a[1]-1).filter(function(x){return x.day===a[2]})}
function evItem(e,showDate){
  return '<div class="item" style="--c:var(--ev)"><div class="b"><div class="t">'+esc(e.title)+'</div>'+(e.text?'<div class="n">'+esc(e.text)+'</div>':'')+'<div class="m">'+(showDate?fd(e.date,{weekday:'short',day:'numeric',month:'short'}):'')+(showDate&&e.time?' · ':'')+(e.time||'')+'</div></div><button class="del" data-a="evdel" data-v="'+e.id+'">Excluir</button></div>';
}
function billItem(x,showDay){
  var dn=!!S.paid[x.key];
  return '<div class="item'+(dn?' done':'')+'" style="--c:var(--bill)"><input type="checkbox" data-pk="'+x.key+'"'+(dn?' checked':'')+' aria-label="Pago"><div class="b"><div class="t">'+esc(x.b.title)+'</div><div class="m">'+(x.b.value?brl(x.b.value)+' · ':'')+(showDay?(x.day?'vence dia '+x.day:'sem data')+' · ':'')+(x.b.rec?'todo mês':'')+'</div></div><button class="del" data-a="billdel" data-v="'+x.b.id+'">Excluir</button></div>';
}
function rCal(){
  var y=view.getFullYear(),m=view.getMonth(),first=new Date(y,m,1).getDay(),g='';
  ['D','S','T','Q','Q','S','S'].forEach(function(w){g+='<div class="wd">'+w+'</div>'});
  for(var i=0;i<42;i++){
    var d=new Date(y,m,1-first+i),ds=iso(d),dots='';
    if(evsOn(ds).length)dots+='<i style="background:var(--ev)"></i>';
    if(billsOn(ds).length)dots+='<i style="background:var(--bill)"></i>';
    g+='<button class="day'+(d.getMonth()!==m?' out':'')+(ds===iso(today)?' today':'')+(ds===sel?' sel':'')+'" data-a="day" data-v="'+ds+'">'+d.getDate()+'<span class="dots">'+dots+'</span></button>';
  }
  var h='<div class="top"><h1>'+view.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</h1><div class="nav"><button data-a="mv" data-v="-1" aria-label="Mês anterior">‹</button> <button data-a="mv" data-v="1" aria-label="Próximo mês">›</button></div></div><div class="cal"><div class="grid">'+g+'</div></div>';
  h+='<h2>'+fd(sel,{weekday:'long',day:'numeric',month:'long'})+'</h2>';
  var l=evsOn(sel).map(function(e){return evItem(e,false)}).join('')+billsOn(sel).map(function(x){return billItem(x,false)}).join('');
  h+=(l||'<div class="empty">Nada marcado neste dia.</div>')+'<button class="link" data-a="goev" data-v="'+sel+'">+ Adicionar evento neste dia</button>';
  return h;
}
function rEv(){
  var t=iso(today),up=S.events.filter(function(e){return e.date>=t}).sort(function(a,b){return (a.date+(a.time||'')).localeCompare(b.date+(b.time||''))}),
      past=S.events.filter(function(e){return e.date<t}).sort(function(a,b){return b.date.localeCompare(a.date)}).slice(0,10);
  var h='<h1>Eventos</h1><h2>Novo evento</h2><div class="form"><input type="text" id="e-t" placeholder="Título (ex.: Prova de Cálculo)"><div class="row"><input type="date" id="e-d" value="'+evDate+'"><input type="time" id="e-h"></div><textarea id="e-n" placeholder="Detalhes (opcional)"></textarea><button class="btn" data-a="evadd">Salvar evento</button></div><h2>Próximos</h2>';
  h+=up.map(function(e){return evItem(e,true)}).join('')||'<div class="empty">Nenhum evento marcado.</div>';
  if(past.length)h+='<h2>Passados</h2>'+past.map(function(e){return evItem(e,true)}).join('');
  return h;
}
function rBills(){
  var y=bview.getFullYear(),m=bview.getMonth(),l=billsIn(y,m),tot=0,pend=0;
  l.forEach(function(x){var v=+x.b.value||0;tot+=v;if(!S.paid[x.key])pend+=v});
  var h='<div class="top"><h1>'+bview.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</h1><div class="nav"><button data-a="bmv" data-v="-1" aria-label="Mês anterior">‹</button> <button data-a="bmv" data-v="1" aria-label="Próximo mês">›</button></div></div>';
  h+='<div class="sum"><div><small>Total do mês</small><b>'+brl(tot)+'</b></div><div><small>A pagar</small><b>'+brl(pend)+'</b></div></div>';
  h+=l.map(function(x){return billItem(x,true)}).join('')||'<div class="empty">Nenhuma conta neste mês.</div>';
  h+='<h2>Nova conta</h2><div class="form"><input type="text" id="b-t" placeholder="Nome (ex.: Internet)"><div class="row"><input type="number" id="b-v" placeholder="Valor (R$)" step="0.01" min="0" inputmode="decimal"></div><label class="chk"><input type="checkbox" id="b-hd"> Tem data de vencimento</label><input type="date" id="b-d" aria-label="Vencimento" style="display:none"><label class="chk"><input type="checkbox" id="b-r"> Repetir todo mês</label><button class="btn" data-a="billadd">Salvar conta</button></div>';
  return h;
}
function rNotes(){
  if(openNote){
    var n=S.notes.filter(function(x){return x.id===openNote})[0];
    if(!n){openNote=null;return rNotes()}
    var h='<button class="link" data-a="noteback">‹ Todas as notas</button><h2 style="margin-top:8px"><input type="text" class="titleIn" id="n-t" value="'+esc(n.title)+'" placeholder="Título"></h2><h2>Lista</h2>';
    h+=n.items.map(function(it,i){return '<div class="item'+(it.done?' done':'')+'" style="--c:var(--ok)"><input type="checkbox" data-a="itck" data-v="'+i+'"'+(it.done?' checked':'')+' aria-label="Feito"><div class="b"><div class="t">'+esc(it.t)+'</div></div><button class="del" data-a="itdel" data-v="'+i+'">Excluir</button></div>'}).join('');
    h+='<div class="row"><input type="text" id="it-new" placeholder="Novo item da lista"><button class="btn" style="flex:none" data-a="itadd">Adicionar</button></div><h2>Anotações</h2><textarea id="n-b" placeholder="Escreva livremente aqui…">'+esc(n.body||'')+'</textarea><p><button class="del" data-a="notedel" data-v="'+n.id+'">Excluir esta nota</button></p>';
    return h;
  }
  var h='<div class="top"><h1>Notas</h1><button class="btn" data-a="notenew">+ Nova nota</button></div>';
  h+=S.notes.map(function(n){var d=n.items.filter(function(i){return i.done}).length;return '<div class="item click" style="--c:var(--ok)" data-a="noteopen" data-v="'+n.id+'"><div class="b"><div class="t">'+esc(n.title||'Sem título')+'</div><div class="m">'+(n.items.length?d+' de '+n.items.length+' itens feitos':'Só texto')+'</div></div></div>'}).join('')||'<div class="empty">Crie uma nota para anotar ideias ou montar uma lista.</div>';
  return h;
}
function render(){
  $('tabs').innerHTML=TABS.map(function(t){return '<button class="'+(tab===t[0]?'on':'')+'" data-a="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('');
  $('app').innerHTML={cal:rCal,ev:rEv,bills:rBills,notes:rNotes}[tab]();
}
function curNote(){return S.notes.filter(function(x){return x.id===openNote})[0]}
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-a]');if(!el)return;
  var a=el.dataset.a,v=el.dataset.v;
  if(a==='tab'){tab=v;openNote=null}
  else if(a==='day'){sel=v;var p=v.split('-');view=new Date(+p[0],+p[1]-1,1)}
  else if(a==='mv')view=new Date(view.getFullYear(),view.getMonth()+(+v),1);
  else if(a==='bmv')bview=new Date(bview.getFullYear(),bview.getMonth()+(+v),1);
  else if(a==='goev'){evDate=v;tab='ev'}
  else if(a==='evadd'){
    var t=$('e-t').value.trim();if(!t){$('e-t').focus();return}
    S.events.push({id:Date.now(),date:$('e-d').value||iso(today),time:$('e-h').value,title:t,text:$('e-n').value.trim()});save();
  }
  else if(a==='evdel'){S.events=S.events.filter(function(e){return String(e.id)!==v});save()}
  else if(a==='billadd'){
    var t=$('b-t').value.trim();if(!t){$('b-t').focus();return}var hd=$('b-hd').checked;if(hd&&!$('b-d').value){$('b-d').focus();return}
    S.bills.push({id:Date.now(),title:t,value:parseFloat($('b-v').value)||0,date:hd?$('b-d').value:'',month:iso(bview).slice(0,7),rec:$('b-r').checked});save();
  }
  else if(a==='billdel'){S.bills=S.bills.filter(function(b){return String(b.id)!==v});save()}
  else if(a==='notenew'){var id=Date.now();S.notes.unshift({id:id,title:'',body:'',items:[]});openNote=id;save()}
  else if(a==='noteopen')openNote=+v;
  else if(a==='noteback')openNote=null;
  else if(a==='notedel'){S.notes=S.notes.filter(function(n){return String(n.id)!==v});openNote=null;save()}
  else if(a==='itadd'){var x=$('it-new').value.trim();if(!x){$('it-new').focus();return}curNote().items.push({t:x,done:false});save()}
  else if(a==='itdel'){curNote().items.splice(+v,1);save()}
  else return;
  render();
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.id==='b-hd'){$('b-d').style.display=t.checked?'block':'none';return}
  if(t.dataset.pk){if(t.checked)S.paid[t.dataset.pk]=true;else delete S.paid[t.dataset.pk];save();render()}
  else if(t.dataset.a==='itck'){var it=curNote().items[+t.dataset.v];it.done=t.checked;save();render()}
});
document.addEventListener('input',function(ev){
  var n=openNote&&curNote();if(!n)return;
  if(ev.target.id==='n-t'){n.title=ev.target.value;save()}
  else if(ev.target.id==='n-b'){n.body=ev.target.value;save()}
});
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.id==='it-new'){ev.preventDefault();document.querySelector('[data-a="itadd"]').click()}});
render();
