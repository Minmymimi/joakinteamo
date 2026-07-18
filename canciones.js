const cancionesDoc = DOC('canciones');
let songsCache = [];

const playlistEmbed = document.getElementById('playlistEmbed');
const songList = document.getElementById('songList');

document.getElementById('savePlaylistBtn').addEventListener('click', () => {
  const url = document.getElementById('playlistUrl').value.trim();
  const id = extractPlaylistId(url);
  if(!id){
    alert('Pegá un link válido de una playlist de Spotify (open.spotify.com/playlist/...)');
    return;
  }
  cancionesDoc.set({ playlistId: id }, { merge: true });
});

function extractPlaylistId(url){
  const match = url.match(/playlist\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

function renderPlaylist(id){
  if(!id) return; // deja el formulario visible
  playlistEmbed.innerHTML = `
    <iframe style="border-radius:14px;" src="https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0"
      width="100%" height="380" frameborder="0" allowfullscreen=""
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
    <div style="text-align:right; margin-top:10px;">
      <button class="btn ghost" id="changePlaylistBtn">Cambiar playlist</button>
    </div>
  `;
  document.getElementById('changePlaylistBtn').addEventListener('click', () => {
    cancionesDoc.set({ playlistId: null }, { merge: true });
  });
}

document.getElementById('addSongBtn').addEventListener('click', () => {
  const val = document.getElementById('songTitle').value.trim();
  if(!val) return;
  const songs = [{ id: Date.now(), title: val }, ...songsCache];
  cancionesDoc.set({ songs }, { merge: true });
  document.getElementById('songTitle').value = '';
});

function removeSong(id){
  const songs = songsCache.filter(s => s.id !== id);
  cancionesDoc.set({ songs }, { merge: true });
}

function renderSongs(songs){
  if(songs.length === 0){
    songList.innerHTML = `<p class="empty-state">Todavía no agregaron ninguna canción.</p>`;
    return;
  }
  songList.innerHTML = songs.map(s => `
    <div class="event-item">
      <div>🎵 ${escapeHtml(s.title)}</div>
      <button onclick="removeSong(${s.id})" aria-label="Borrar">✕</button>
    </div>
  `).join('');
}

cancionesDoc.onSnapshot((doc) => {
  const data = doc.exists ? doc.data() : {};
  songsCache = data.songs || [];
  renderPlaylist(data.playlistId || null);
  if(!data.playlistId){
    playlistEmbed.innerHTML = `
      <p style="color:var(--cream-dim);">Pegá el link de tu playlist de Spotify para que suene acá.</p>
      <div class="song-form">
        <input type="text" id="playlistUrl" placeholder="https://open.spotify.com/playlist/...">
        <button class="btn" id="savePlaylistBtn">Guardar</button>
      </div>
    `;
    document.getElementById('savePlaylistBtn').addEventListener('click', () => {
      const url = document.getElementById('playlistUrl').value.trim();
      const id = extractPlaylistId(url);
      if(!id){
        alert('Pegá un link válido de una playlist de Spotify (open.spotify.com/playlist/...)');
        return;
      }
      cancionesDoc.set({ playlistId: id }, { merge: true });
    });
  }
  renderSongs(songsCache);
}, (err) => {
  songList.innerHTML = `<p class="empty-state">No se pudo conectar con la base de datos. Revisá firebase-config.js</p>`;
  console.error(err);
});
