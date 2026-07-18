document.getElementById('exportBtn').addEventListener('click', async () => {
  const data = {};
  const fechas = await DOC('fechas').get();
  const notas = await DOC('notas').get();
  const canciones = await DOC('canciones').get();
  const fotosSnap = await db.collection('fotos').get();
  const cartasSnap = await db.collection('cartas').get();

  data.fechas = fechas.exists ? fechas.data() : {};
  data.notas = notas.exists ? notas.data() : {};
  data.canciones = canciones.exists ? canciones.data() : {};
  data.fotos = fotosSnap.docs.map(d => d.data());
  data.cartas = cartasSnap.docs.map(d => ({ ...d.data(), createdAt: null }));

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nuestro-mundo-copia.json';
  a.click();
  URL.revokeObjectURL(url);
});

const importInput = document.getElementById('importInput');
const importMsg = document.getElementById('importMsg');

document.getElementById('importBtn').addEventListener('click', () => importInput.click());

importInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try{
      const data = JSON.parse(ev.target.result);
      if(data.fechas) await DOC('fechas').set(data.fechas, { merge: true });
      if(data.notas) await DOC('notas').set(data.notas, { merge: true });
      if(data.canciones) await DOC('canciones').set(data.canciones, { merge: true });
      if(Array.isArray(data.fotos)){
        for(const f of data.fotos){
          await db.collection('fotos').add({ ...f, addedAt: firebase.firestore.FieldValue.serverTimestamp() });
        }
      }
      if(Array.isArray(data.cartas)){
        for(const c of data.cartas){
          await db.collection('cartas').add({ ...c, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        }
      }
      importMsg.textContent = '¡Listo! Se restauró la copia en la base de datos compartida.';
      importMsg.style.color = 'var(--gold)';
    }catch(err){
      importMsg.textContent = 'Ese archivo no se pudo leer. Asegurate de elegir un .json exportado desde acá.';
      importMsg.style.color = 'var(--rose)';
      console.error(err);
    }
  };
  reader.readAsText(file);
});
