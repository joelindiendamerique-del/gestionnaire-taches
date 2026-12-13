/* ============================================================
   Gestionnaire de tâches — logique JavaScript
   JavaScript pur (vanilla), sans dépendance ni minification
   ============================================================ */

"use strict";

// ---------- État de l'application ----------

// Chaque tâche : { id: number, libelle: string, terminee: boolean }
let taches = chargerTaches();

let filtreActuel = "toutes"; // "toutes" | "actives" | "terminees"

// ---------- Références au DOM ----------

const formulaire = document.getElementById("formulaire-ajout");
const champTache = document.getElementById("champ-tache");
const listeTaches = document.getElementById("liste-taches");
const compteur = document.getElementById("compteur");
const messageVide = document.getElementById("message-vide");
const boutonSupprimerTerminees = document.getElementById(
  "bouton-supprimer-terminees"
);
const boutonsFiltre = document.querySelectorAll(".filtre");

// ---------- Persistance (localStorage) ----------

const CLE_STOCKAGE = "gestionnaire-taches";

function chargerTaches() {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    return brut ? JSON.parse(brut) : [];
  } catch (erreur) {
    console.warn("Lecture du stockage impossible :", erreur);
    return [];
  }
}

function sauvegarderTaches() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
  } catch (erreur) {
    console.warn("Écriture dans le stockage impossible :", erreur);
  }
}

// ---------- Opérations sur les tâches ----------

function ajouterTache(libelle) {
  taches.push({
    id: Date.now(),
    libelle: libelle.trim(),
    terminee: false,
  });
  sauvegarderTaches();
  rendre();
}

function basculerTerminee(id) {
  const tache = taches.find((t) => t.id === id);
  if (tache) {
    tache.terminee = !tache.terminee;
    sauvegarderTaches();
    rendre();
  }
}

function supprimerTache(id) {
  taches = taches.filter((t) => t.id !== id);
  sauvegarderTaches();
  rendre();
}

function supprimerTachesTerminees() {
  taches = taches.filter((t) => !t.terminee);
  sauvegarderTaches();
  rendre();
}

// ---------- Rendu ----------

function tachesFiltrees() {
  switch (filtreActuel) {
    case "actives":
      return taches.filter((t) => !t.terminee);
    case "terminees":
      return taches.filter((t) => t.terminee);
    default:
      return taches;
  }
}

function rendre() {
  const visibles = tachesFiltrees();

  // Vider la liste avant de reconstruire
  listeTaches.innerHTML = "";

  for (const tache of visibles) {
    const li = document.createElement("li");
    li.className = "tache" + (tache.terminee ? " terminee" : "");
    li.dataset.id = String(tache.id);

    const caseCoche = document.createElement("input");
    caseCoche.type = "checkbox";
    caseCoche.checked = tache.terminee;
    caseCoche.setAttribute("aria-label", "Marquer « " + tache.libelle + " »");
    caseCoche.addEventListener("change", () => basculerTerminee(tache.id));

    const libelle = document.createElement("span");
    libelle.className = "libelle";
    libelle.textContent = tache.libelle;

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.className = "bouton bouton-supprimer";
    boutonSupprimer.textContent = "✕";
    boutonSupprimer.setAttribute(
      "aria-label",
      "Supprimer « " + tache.libelle + " »"
    );
    boutonSupprimer.addEventListener("click", () => supprimerTache(tache.id));

    li.appendChild(caseCoche);
    li.appendChild(libelle);
    li.appendChild(boutonSupprimer);
    listeTaches.appendChild(li);
  }

  // Message "aucune tâche"
  messageVide.hidden = visibles.length > 0;

  // Compteur de tâches restantes
  const restantes = taches.filter((t) => !t.terminee).length;
  compteur.textContent =
    restantes === 1 ? "1 tâche restante" : restantes + " tâches restantes";
}

// ---------- Événements ----------

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const libelle = champTache.value.trim();
  if (libelle === "") {
    return;
  }
  ajouterTache(libelle);
  champTache.value = "";
  champTache.focus();
});

boutonsFiltre.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    filtreActuel = bouton.dataset.filtre;

    boutonsFiltre.forEach((b) => b.classList.remove("actif"));
    bouton.classList.add("actif");

    rendre();
  });
});

boutonSupprimerTerminees.addEventListener("click", supprimerTachesTerminees);

// ---------- Démarrage ----------

rendre();
