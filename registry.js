import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAk3TYeyALujTKQbcW7wpmBmcoud6Gv06s",
  authDomain: "urh2-aaa13.firebaseapp.com",
  projectId: "urh2-aaa13",
  storageBucket: "urh2-aaa13.firebasestorage.app",
  messagingSenderId: "23035313137",
  appId: "1:23035313137:web:b4600526c3cfe37fea2250"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const COLLECTION_NAME = "welcomeBonusIds";

const registryIdInput = document.getElementById("registryIdInput");
const checkBtn = document.getElementById("checkBtn");
const saveBtn = document.getElementById("saveBtn");
const registryStatusCard = document.getElementById("registryStatusCard");
const registryStatusTitle = document.getElementById("registryStatusTitle");
const registryStatusText = document.getElementById("registryStatusText");
const registryMeta = document.getElementById("registryMeta");

let latestLookup = {
  id: "",
  exists: false,
  checked: false,
};
let inputDebounceTimer = null;
let activeCheckToken = 0;

function normalizeId(value = "") {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

function setStatus({ title, text, tone = "muted" }) {
  registryStatusTitle.textContent = title;
  registryStatusText.textContent = text;
  registryStatusCard.className = `status-card ${tone}`;
}

function setMeta(text) {
  registryMeta.textContent = text;
}

async function checkId() {
  const safeId = normalizeId(registryIdInput.value);
  registryIdInput.value = safeId;
  const token = ++activeCheckToken;

  if (!safeId) {
    latestLookup = { id: "", exists: false, checked: false };
    saveBtn.disabled = true;
    setStatus({
      title: "ID invalide",
      text: "Entre un ID valide avant de lancer la vérification.",
      tone: "exists",
    });
    setMeta("Aucune vérification effectuée.");
    return;
  }

  setStatus({
    title: "Vérification en cours",
    text: `Recherche de ${safeId} dans Firestore...`,
    tone: "loading",
  });
  saveBtn.disabled = true;

  const ref = doc(db, COLLECTION_NAME, safeId);
  const snap = await getDoc(ref);
  if (token !== activeCheckToken) return;
  latestLookup = {
    id: safeId,
    exists: snap.exists(),
    checked: true,
  };

  if (snap.exists()) {
    const data = snap.data() || {};
    setStatus({
      title: "ID déjà utilisé",
      text: `${safeId} existe déjà dans la base.`,
      tone: "exists",
    });
    setMeta(`Créé le: ${data.createdAtMs ? new Date(data.createdAtMs).toLocaleString("fr-FR") : "date inconnue"}`);
    saveBtn.disabled = true;
    return;
  }

  setStatus({
    title: "ID disponible",
    text: `${safeId} n'existe pas encore. Tu peux maintenant le sauvegarder.`,
    tone: "available",
  });
  setMeta("ID libre, prêt à être enregistré.");
  saveBtn.disabled = false;
}

async function saveId() {
  if (!latestLookup.checked || latestLookup.exists || !latestLookup.id) return;

  const safeId = latestLookup.id;
  saveBtn.disabled = true;
  setStatus({
    title: "Enregistrement en cours",
    text: `Sauvegarde de ${safeId}...`,
    tone: "loading",
  });

  const ref = doc(db, COLLECTION_NAME, safeId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    latestLookup.exists = true;
    setStatus({
      title: "ID déjà utilisé",
      text: `${safeId} a été enregistré entre-temps.`,
      tone: "exists",
    });
    setMeta("La base a été mise à jour avant ton clic.");
    return;
  }

  const now = Date.now();
  await setDoc(ref, {
    id: safeId,
    normalizedId: safeId,
    createdAtMs: now,
    createdAt: serverTimestamp(),
    source: "bonus-tools-registry",
  });

  latestLookup.exists = true;
  setStatus({
    title: "ID sauvegardé",
    text: `${safeId} a bien été enregistré dans Firestore.`,
    tone: "available",
  });
  setMeta(`Enregistré le ${new Date(now).toLocaleString("fr-FR")}.`);
}

checkBtn.addEventListener("click", () => {
  void checkId();
});

saveBtn.addEventListener("click", () => {
  void saveId();
});

registryIdInput.addEventListener("input", () => {
  const safeId = normalizeId(registryIdInput.value);
  registryIdInput.value = safeId;
  latestLookup = { id: safeId, exists: false, checked: false };
  saveBtn.disabled = true;
  activeCheckToken += 1;
  if (inputDebounceTimer) {
    clearTimeout(inputDebounceTimer);
    inputDebounceTimer = null;
  }
  if (!safeId) {
    setStatus({
      title: "En attente",
      text: "Rentre un ID puis lance la vérification.",
      tone: "muted",
    });
    setMeta("Aucune vérification effectuée.");
    return;
  }
  setStatus({
    title: "Préparation",
    text: `Vérification automatique de ${safeId} dans un instant...`,
    tone: "loading",
  });
  setMeta("Analyse automatique en cours.");
  inputDebounceTimer = setTimeout(() => {
    inputDebounceTimer = null;
    void checkId();
  }, 280);
});
