const todayDoy = dayOfYear(new Date());
let notesCache = {};

const notasDoc = DOC('notas');
const dayBadge = document.getElementById('dayBadge');
const todayArea = document.getElementById('todayArea');
const dayTrack = document.getElementById('dayTrack');
const authorMode = document.getElementById('authorMode');
const modalBack = document.getElementById('modalBack');
const modalDayLabel = document.getElementById('modalDayLabel');
const modalBody = document.getElementById('modalBody');

document.getElementById('closeModal').addEventListener('click', () => modalBack.classList.add('hidden'));
authorMode.addEventListener('change', renderTrack);

dayBadge.textContent = `Día ${todayDoy} de 365`;

function setNote(day, text){
  notasDoc.set({ byDay: { [day]: text } }, { merge: true });
}

function renderToday(){
  const text = notesCache[todayDoy];
  if(text){
    todayArea.innerHTML = `<div class="note-view">${escapeHtml(text)}</div>`;
  }else{
    todayArea.innerHTML = `
      <p style="margin-top:0;">Todavía no escribiste la nota de hoy.</p>
      <textarea id="todayInput" placeholder="Escribí algo para hoy..."></textarea>
      <div style="margin-top:12px; text-align:right;">
        <button class="btn" id="saveTodayBtn">Guardar nota de hoy</button>
      </div>
    `;
    document.getElementById('saveTodayBtn').addEventListener('click', () => {
      const val = document.getElementById('todayInput').value.trim();
      if(!val) return;
      setNote(todayDoy, val);
    });
  }
}

function renderTrack(){
  const author = authorMode.checked;
  let html = '';
  for(let d=1; d<=365; d++){
    const written = !!notesCache[d];
    const locked = d > todayDoy && !author;
    const isToday = d === todayDoy;
    html += `<div class="day-dot ${written?'written':''} ${isToday?'today':''} ${locked?'locked-day':''}"
      onclick="${locked ? '' : `openDay(${d})`}" title="Día ${d}">${d}</div>`;
  }
  dayTrack.innerHTML = html;
}

function openDay(day){
  const text = notesCache[day] || '';
  modalDayLabel.textContent = `Día ${day} de 365`;
  const canWrite = day <= todayDoy || authorMode.checked;

  if(text && !authorMode.checked){
    modalBody.innerHTML = `<div class="note-view">${escapeHtml(text)}</div>`;
  }else if(canWrite){
    modalBody.innerHTML = `
      <textarea id="dayInput" placeholder="Escribí la nota para este día...">${escapeHtml(text)}</textarea>
      <div style="margin-top:12px; text-align:right;">
        <button class="btn" id="saveDayBtn">Guardar</button>
      </div>
    `;
    document.getElementById('saveDayBtn').addEventListener('click', () => {
      const val = document.getElementById('dayInput').value.trim();
      setNote(day, val);
      modalBack.classList.add('hidden');
    });
  }else{
    modalBody.innerHTML = `<p class="locked">Esta nota todavía no llegó. Volvé este día 💛</p>`;
  }
  modalBack.classList.remove('hidden');
}

notasDoc.onSnapshot((doc) => {
  notesCache = (doc.exists && doc.data().byDay) ? doc.data().byDay : {};
  renderToday();
  renderTrack();
}, (err) => {
  todayArea.innerHTML = `<p class="empty-state">No se pudo conectar con la base de datos. Revisá firebase-config.js</p>`;
  console.error(err);
});
