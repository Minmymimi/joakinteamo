const cartasCol = db.collection('cartas');
let editingId = null;
let openId = null;
let lettersCache = [];

const letterList = document.getElementById('letterList');
const letterTitle = document.getElementById('letterTitle');
const letterBody = document.getElementById('letterBody');
const formTitle = document.getElementById('formTitle');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const modalBack = document.getElementById('modalBack');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');

document.getElementById('saveLetterBtn').addEventListener('click', saveLetter);
cancelEditBtn.addEventListener('click', resetForm);
document.getElementById('closeModal').addEventListener('click', () => modalBack.classList.add('hidden'));
document.getElementById('deleteLetterBtn').addEventListener('click', () => {
  cartasCol.doc(openId).delete();
  modalBack.classList.add('hidden');
});
document.getElementById('editLetterBtn').addEventListener('click', () => {
  const letter = lettersCache.find(l => l.id === openId);
  if(!letter) return;
  editingId = letter.id;
  letterTitle.value = letter.title;
  letterBody.value = letter.body;
  formTitle.textContent = 'Editar carta';
  cancelEditBtn.classList.remove('hidden');
  modalBack.classList.add('hidden');
  window.scrollTo({top:0, behavior:'smooth'});
});

function resetForm(){
  editingId = null;
  letterTitle.value = '';
  letterBody.value = '';
  formTitle.textContent = 'Escribir una carta';
  cancelEditBtn.classList.add('hidden');
}

function saveLetter(){
  const title = letterTitle.value.trim();
  const body = letterBody.value.trim();
  if(!title || !body) return;
  if(editingId){
    cartasCol.doc(editingId).update({ title, body });
  }else{
    cartasCol.add({
      title, body,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      read: false
    });
  }
  resetForm();
}

function openLetter(id){
  const letter = lettersCache.find(l => l.id === id);
  if(!letter) return;
  openId = id;
  if(!letter.read) cartasCol.doc(id).update({ read: true });
  modalTitle.textContent = letter.title;
  modalBody.textContent = letter.body;
  modalBack.classList.remove('hidden');
}

function render(letters){
  if(letters.length === 0){
    letterList.innerHTML = `<p class="empty-state">Todavía no hay cartas escritas.</p>`;
    return;
  }
  letterList.innerHTML = letters.map(l => {
    const d = l.createdAt && l.createdAt.toDate ? l.createdAt.toDate() : new Date();
    const dateStr = d.toLocaleDateString('es-ES', { day:'numeric', month:'long', year:'numeric' });
    return `
      <div class="letter-row" onclick="openLetter('${l.id}')">
        <div>
          <span class="title">${escapeHtml(l.title)}</span>
          <span class="date">${dateStr}</span>
        </div>
        ${l.read ? '' : '<span class="unread" title="sin leer"></span>'}
      </div>
    `;
  }).join('');
}

cartasCol.orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
  lettersCache = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  render(lettersCache);
}, (err) => {
  letterList.innerHTML = `<p class="empty-state">No se pudo conectar con la base de datos. Revisá firebase-config.js</p>`;
  console.error(err);
});
