document.addEventListener('DOMContentLoaded',()=>{
 const year=document.getElementById('year'); if(year) year.textContent=new Date().getFullYear();
 const search=document.getElementById('toolSearch');
 const cards=[...document.querySelectorAll('.tool-card[data-search]')];
 const sections=[...document.querySelectorAll('.category-section')];
 const count=document.getElementById('toolCount'); const empty=document.getElementById('noResults');
 function filter(){const q=(search?.value||'').toLocaleLowerCase('pt').trim();let visible=0;
  cards.forEach(card=>{const ok=!q||(card.dataset.search||'').toLocaleLowerCase('pt').includes(q)||card.innerText.toLocaleLowerCase('pt').includes(q);card.hidden=!ok;if(ok)visible++;});
  sections.forEach(section=>{section.hidden=!section.querySelector('.tool-card:not([hidden])');});
  if(count)count.textContent=visible+' ferramenta'+(visible===1?'':'s'); if(empty)empty.hidden=visible!==0;
 }
 if(search)search.addEventListener('input',filter);
});
