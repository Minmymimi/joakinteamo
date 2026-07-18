const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const grid = document.getElementById('grid');
const emptyState = document.getElementById('emptyState');
const fotosCol = db.collection('fotos');

uploadBox.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  for(const file of files){
    try{
      const dataUrl = await resizeImage(file, 700);
      await fotosCol.add({
        src: dataUrl,
        addedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }catch(err){
      alert('No se pudo subir una de las fotos. Probá con otra o una más liviana.');
      console.error(err);
    }
  }
  fileInput.value = '';
});

function resizeImage(file, maxDim){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if(width > height && width > maxDim){
          height = Math.round(height * (maxDim/width));
          width = maxDim;
        }else if(height > maxDim){
          width = Math.round(width * (maxDim/height));
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function deletePhoto(id){
  fotosCol.doc(id).delete();
}

fotosCol.orderBy('addedAt', 'desc').onSnapshot((snapshot) => {
  const photos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  emptyState.classList.toggle('hidden', photos.length > 0);
  grid.innerHTML = photos.map(p => `
    <div class="photo-card">
      <img src="${p.src}" alt="foto guardada" loading="lazy">
      <button onclick="deletePhoto('${p.id}')" aria-label="Borrar foto">✕</button>
    </div>
  `).join('');
}, (err) => {
  grid.innerHTML = `<p class="empty-state">No se pudo conectar con la base de datos. Revisá firebase-config.js</p>`;
  console.error(err);
});
