firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const DOC = (name) => db.collection('nuestro-mundo').doc(name);
