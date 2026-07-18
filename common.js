// Fondo de estrellas, ligero y decorativo
function paintStars(){
  const container = document.getElementById('stars');
  if(!container) return;
  const count = window.innerWidth < 600 ? 60 : 110;
  for(let i=0;i<count;i++){
    const s = document.createElement('div');
    s.className='star';
    const size = Math.random()*2 + 1;
    s.style.width = size+'px';
    s.style.height = size+'px';
    s.style.top = Math.random()*100+'%';
    s.style.left = Math.random()*100+'%';
    s.style.animationDelay = (Math.random()*4)+'s';
    s.style.animationDuration = (3+Math.random()*3)+'s';
    container.appendChild(s);
  }
}
document.addEventListener('DOMContentLoaded', paintStars);

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function dayOfYear(date){
  const start = new Date(date.getFullYear(),0,0);
  const diff = date - start;
  return Math.floor(diff / 86400000);
}
