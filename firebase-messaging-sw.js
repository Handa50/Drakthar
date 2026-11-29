importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBvftruxqIx8vzVLJqVUfp0VCibtWMHTYg",
  authDomain: "academia-drakthar.firebaseapp.com",
  projectId: "academia-drakthar",
  storageBucket: "academia-drakthar.firebasestorage.app",
  messagingSenderId: "598529374547",
  appId: "1:598529374547:web:b0cc0c812eec90c62449a6"
});

const messaging = firebase.messaging();
