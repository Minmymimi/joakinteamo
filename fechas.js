const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DOWS = ['L','M','X','J','V','S','D'];

let current = new Date();
current.setDate(1);
let selectedDate = null;
let eventsCache = {};

const fechasDoc = DOC('fechas');
const monthLabel = document.getElementById('monthLabel');
const calGrid = document.getElementById('calGrid');
const eventList = document.getElementById('eventList');
const modalBack = document.getElementById('modalBack');
const modalDate = document.getElementById('modalDate');
const eventTitle = document.getElementById('eventTitle');

document.getElementById('prevMonth').addEventListener('click', () => {
  current.setMonth(current.getMonth()-1);
  renderCalendar();
});
document.getElementById('nextMonth').addEventListener('click', () => {
  current.setMonth(current.getMonth()+1);
  renderCalendar();
});
document.getElementById('cancelBtn').addEventListener('click', closeModal);
document.getElementById('saveEventBtn').addEventListener('click', saveEvent);

function closeModal(){
  modalBack.classList.add('hidden');
  eventTitle.value = '';
}

function openModal(dateStr){
  selectedDate = dateStr;
  const [y,m,d] = dateStr.split('-').map(Number);
  modalDate.textContent = `${d} de ${MONTHS[m-1]}`;
  modalBack.classList.remove('hidden');
  eventTitle.focus();
}

function saveEvent(){
  const text = eventTitle.value.trim();
  if(!text) return;
  const events = { ...eventsCache };
  if(!events[selectedDate]) events[selectedDate] = [];
  events[selectedDate] = [...events[selectedDate], text];
  fechasDoc.set({ events }, { merge: true });
  closeModal();
}

function removeEvent(dateStr, idx){
  const events = { ...eventsCache };
  events[dateStr] = events[dateStr].filter((_,i) => i !== idx);
  if(events[dateStr].length === 0) delete events[dateStr];
  fechasDoc.set({ events }, { merge: true });
}

function fmt(y,m,d){
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}

function renderCalendar(){
  const y = current.getFullYear();
  const m = current.getMonth();
  monthLabel.textContent = `${MONTHS[m]} ${y}`;

  const firstDow = (new Date(y,m,1).getDay() + 6) % 7;
  const daysInMonth = new Date(y,m+1,0).getDate();
  const todayStr = fmt(new Date().getFullYear(), new Date().getMonth()+1, new Date().getDate());

  let html = DOWS.map(d => `<div class="dow">${d}</div>`).join('');
  for(let i=0;i<firstDow;i++) html += `<div class="cal-day empty"></div>`;
  for(let d=1; d<=daysInMonth; d++){
    const dateStr = fmt(y, m+1, d);
    const hasEvent = !!eventsCache[dateStr];
    const isToday = dateStr === todayStr;
    html += `<div class="cal-day ${hasEvent?'has-event':''} ${isToday?'today':''}" onclick="openModal('${dateStr}')">
      ${d}${hasEvent ? '<span class="dot"></span>' : ''}
    </div>`;
  }
  calGrid.innerHTML = html;
}

function renderEventList(){
  const dates = Object.keys(eventsCache).sort();
  if(dates.length === 0){
    eventList.innerHTML = `<p class="empty-state">Todavía no marcaron ninguna fecha.</p>`;
    return;
  }
  eventList.innerHTML = dates.map(dateStr => {
    const [y,m,d] = dateStr.split('-').map(Number);
    return eventsCache[dateStr].map((text, idx) => `
      <div class="event-item">
        <div>
          <span class="when">${d} de ${MONTHS[m-1]} de ${y}</span>
          ${escapeHtml(text)}
        </div>
        <button onclick="removeEvent('${dateStr}', ${idx})" aria-label="Borrar">✕</button>
      </div>
    `).join('');
  }).join('');
}

fechasDoc.onSnapshot((doc) => {
  eventsCache = (doc.exists && doc.data().events) ? doc.data().events : {};
  renderCalendar();
  renderEventList();
}, (err) => {
  eventList.innerHTML = `<p class="empty-state">No se pudo conectar con la base de datos. Revisá firebase-config.js</p>`;
  console.error(err);
});

renderCalendar();
