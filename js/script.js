<<<<<<< HEAD
function lire(cle) {
    return JSON.parse(localStorage.getItem(cle)) || [];
}

function sauver(cle, data) {
    localStorage.setItem(cle, JSON.stringify(data));
}

function val(id) {
    return document.getElementById(id).value.trim();
}

function message(id, texte, ok) {
    const el = document.getElementById(id);
    el.textContent = texte;
    el.className = ok ? "alert alert-success" : "alert alert-danger";
}

function emailOk(email) {
    return email.includes("@") && email.includes(".") && !email.includes(" ");
}

function telOk(tel) {
    return tel.length === 8 && !isNaN(tel);
}

function aujourdHui() {
    return new Date().toISOString().split("T")[0];
}

// --- Accueil ---

const livres = document.querySelectorAll(".livre");
const recherche = document.getElementById("recherche");
let categorie = "tous";

function filtrer() {
    const mot = recherche.value.trim().toLowerCase();
    let trouves = 0;

    livres.forEach((livre) => {
        const titre = livre.querySelector("h3").textContent.toLowerCase();
        const auteur = livre.querySelector(".auteur").textContent.toLowerCase();
        const cat = livre.dataset.categorie;

        const matchMot = titre.includes(mot) || auteur.includes(mot);
        const matchCat = categorie === "tous" || cat === categorie;

        if (matchMot && matchCat) {
            livre.classList.remove("cache");
            trouves++;
        } else {
            livre.classList.add("cache");
        }
    });

    document.getElementById("aucun-resultat").classList.toggle("cache", trouves > 0);
}

if (recherche) {
    recherche.addEventListener("input", filtrer);

    document.getElementById("form-recherche").addEventListener("submit", (e) => {
        e.preventDefault();
        filtrer();
    });

    document.querySelectorAll(".categories button").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".categories button").forEach((b) => b.classList.remove("actif"));
            btn.classList.add("actif");
            categorie = btn.dataset.filtre;
            filtrer();
        });
    });

    livres.forEach((livre) => {
        const titre = livre.querySelector("h3").textContent;

        livre.querySelector(".btn-details").addEventListener("click", () => {
            livre.querySelector(".details").classList.toggle("cache");
        });

        livre.querySelector(".btn-reserver").addEventListener("click", () => {
            sessionStorage.setItem("livreChoisi", titre);
            window.location.href = "reservation.html";
        });
    });
}

// --- Contact ---

const formContact = document.getElementById("form-contact");

if (formContact) {
    formContact.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("contact-nom");
        const email = val("contact-email");
        const sujet = val("contact-sujet");
        const msg = val("contact-message");

        if (nom.length < 3) {
            message("retour-contact", "Nom trop court.", false);
        } else if (!emailOk(email)) {
            message("retour-contact", "Email invalide.", false);
        } else if (!sujet) {
            message("retour-contact", "Sujet obligatoire.", false);
        } else if (msg.length < 10) {
            message("retour-contact", "Message trop court.", false);
        } else {
            const messages = lire("messages");
            messages.push({ nom, email, sujet, message: msg, date: aujourdHui() });
            sauver("messages", messages);
            formContact.reset();
            message("retour-contact", "Message envoyé.", true);
        }
    });
}

// --- Inscription ---

const formInscription = document.getElementById("form-inscription");

if (formInscription) {
    formInscription.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("nom");
        const prenom = val("prenom");
        const email = val("email").toLowerCase();
        const tel = val("tel");
        const mdp = document.getElementById("mdp").value;
        const confirmMdp = document.getElementById("mdp-confirmation").value;
        const clients = lire("clients");

        if (nom.length < 2 || prenom.length < 2) {
            message("retour-inscription", "Nom et prénom obligatoires.", false);
        } else if (!emailOk(email)) {
            message("retour-inscription", "Email invalide.", false);
        } else if (!telOk(tel)) {
            message("retour-inscription", "Téléphone : 8 chiffres.", false);
        } else if (mdp.length < 6) {
            message("retour-inscription", "Mot de passe : 6 caractères minimum.", false);
        } else if (mdp !== confirmMdp) {
            message("retour-inscription", "Les mots de passe ne correspondent pas.", false);
        } else if (clients.some((c) => c.email === email)) {
            message("retour-inscription", "Cet email est déjà utilisé.", false);
        } else {
            clients.push({ nom, prenom, email, tel, mdp });
            sauver("clients", clients);
            formInscription.reset();
            message("retour-inscription", "Compte créé.", true);
        }
    });
}

// --- Connexion ---

const formConnexion = document.getElementById("form-connexion");

function majSession() {
    const prenom = sessionStorage.getItem("clientConnecte");
    const zone = document.getElementById("etat-session");
    const btn = document.getElementById("btn-deconnexion");

    if (prenom) {
        zone.textContent = "Connecté : " + prenom;
        btn.classList.remove("cache");
    } else {
        zone.textContent = "Non connecté.";
        btn.classList.add("cache");
    }
}

if (formConnexion) {
    formConnexion.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = val("login-email").toLowerCase();
        const mdp = document.getElementById("login-mdp").value;
        const client = lire("clients").find((c) => c.email === email && c.mdp === mdp);

        if (!client) {
            message("retour-connexion", "Identifiants incorrects.", false);
        } else {
            sessionStorage.setItem("clientConnecte", client.prenom);
            formConnexion.reset();
            message("retour-connexion", "Bienvenue " + client.prenom, true);
            majSession();
        }
    });

    document.getElementById("btn-deconnexion").addEventListener("click", () => {
        sessionStorage.removeItem("clientConnecte");
        document.getElementById("retour-connexion").className = "cache";
        majSession();
    });

    majSession();
}

// --- Réservation ---

const formReservation = document.getElementById("form-reservation");

function afficherReservations() {
    const corps = document.getElementById("liste-reservations");
    const filtre = val("recherche-reservation").toLowerCase();
    const reservations = lire("reservations");
    corps.innerHTML = "";

    reservations.forEach((r, index) => {
        if ((r.nom + " " + r.livre).toLowerCase().includes(filtre)) {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${r.nom}</td>
                <td>${r.livre}</td>
                <td>${r.date}</td>
                <td>${r.duree} jours</td>
                <td><button class="btn btn-sm btn-danger">Annuler</button></td>
            `;

            tr.querySelector("button").addEventListener("click", () => {
                reservations.splice(index, 1);
                sauver("reservations", reservations);
                afficherReservations();
            });

            corps.appendChild(tr);
        }
    });
}

if (formReservation) {
    const livreChoisi = sessionStorage.getItem("livreChoisi");
    if (livreChoisi) {
        document.getElementById("res-livre").value = livreChoisi;
    }

    document.getElementById("res-date").min = aujourdHui();

    formReservation.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("res-nom");
        const email = val("res-email");
        const livre = val("res-livre");
        const date = val("res-date");
        const duree = Number(val("res-duree"));

        if (nom.length < 3) {
            message("retour-reservation", "Nom trop court.", false);
        } else if (!emailOk(email)) {
            message("retour-reservation", "Email invalide.", false);
        } else if (!livre) {
            message("retour-reservation", "Choisissez un livre.", false);
        } else if (!date || date < aujourdHui()) {
            message("retour-reservation", "Date invalide.", false);
        } else if (!duree || duree < 1 || duree > 30) {
            message("retour-reservation", "Durée : entre 1 et 30 jours.", false);
        } else {
            const reservations = lire("reservations");
            reservations.push({ nom, email, livre, date, duree });
            sauver("reservations", reservations);
            formReservation.reset();
            sessionStorage.removeItem("livreChoisi");
            message("retour-reservation", "Réservation ajoutée.", true);
            afficherReservations();
        }
    });

    document.getElementById("recherche-reservation").addEventListener("input", afficherReservations);
    afficherReservations();
}
=======
function lire(cle) {
    return JSON.parse(localStorage.getItem(cle)) || [];
}

function sauver(cle, data) {
    localStorage.setItem(cle, JSON.stringify(data));
}

function val(id) {
    return document.getElementById(id).value.trim();
}

function message(id, texte, ok) {
    const el = document.getElementById(id);
    el.textContent = texte;
    el.className = ok ? "alert alert-success" : "alert alert-danger";
}

function emailOk(email) {
    return email.includes("@") && email.includes(".") && !email.includes(" ");
}

function telOk(tel) {
    return tel.length === 8 && !isNaN(tel);
}

function aujourdHui() {
    return new Date().toISOString().split("T")[0];
}

// --- Accueil ---

const livres = document.querySelectorAll(".livre");
const recherche = document.getElementById("recherche");
let categorie = "tous";

function filtrer() {
    const mot = recherche.value.trim().toLowerCase();
    let trouves = 0;

    livres.forEach((livre) => {
        const titre = livre.querySelector("h3").textContent.toLowerCase();
        const auteur = livre.querySelector(".auteur").textContent.toLowerCase();
        const cat = livre.dataset.categorie;

        const matchMot = titre.includes(mot) || auteur.includes(mot);
        const matchCat = categorie === "tous" || cat === categorie;

        if (matchMot && matchCat) {
            livre.classList.remove("cache");
            trouves++;
        } else {
            livre.classList.add("cache");
        }
    });

    document.getElementById("aucun-resultat").classList.toggle("cache", trouves > 0);
}

if (recherche) {
    recherche.addEventListener("input", filtrer);

    document.getElementById("form-recherche").addEventListener("submit", (e) => {
        e.preventDefault();
        filtrer();
    });

    document.querySelectorAll(".categories button").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".categories button").forEach((b) => b.classList.remove("actif"));
            btn.classList.add("actif");
            categorie = btn.dataset.filtre;
            filtrer();
        });
    });

    livres.forEach((livre) => {
        const titre = livre.querySelector("h3").textContent;

        livre.querySelector(".btn-details").addEventListener("click", () => {
            livre.querySelector(".details").classList.toggle("cache");
        });

        livre.querySelector(".btn-reserver").addEventListener("click", () => {
            sessionStorage.setItem("livreChoisi", titre);
            window.location.href = "reservation.html";
        });
    });
}

// --- Contact ---

const formContact = document.getElementById("form-contact");

if (formContact) {
    formContact.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("contact-nom");
        const email = val("contact-email");
        const sujet = val("contact-sujet");
        const msg = val("contact-message");

        if (nom.length < 3) {
            message("retour-contact", "Nom trop court.", false);
        } else if (!emailOk(email)) {
            message("retour-contact", "Email invalide.", false);
        } else if (!sujet) {
            message("retour-contact", "Sujet obligatoire.", false);
        } else if (msg.length < 10) {
            message("retour-contact", "Message trop court.", false);
        } else {
            const messages = lire("messages");
            messages.push({ nom, email, sujet, message: msg, date: aujourdHui() });
            sauver("messages", messages);
            formContact.reset();
            message("retour-contact", "Message envoyé.", true);
        }
    });
}

// --- Inscription ---

const formInscription = document.getElementById("form-inscription");

if (formInscription) {
    formInscription.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("nom");
        const prenom = val("prenom");
        const email = val("email").toLowerCase();
        const tel = val("tel");
        const mdp = document.getElementById("mdp").value;
        const confirmMdp = document.getElementById("mdp-confirmation").value;
        const clients = lire("clients");

        if (nom.length < 2 || prenom.length < 2) {
            message("retour-inscription", "Nom et prénom obligatoires.", false);
        } else if (!emailOk(email)) {
            message("retour-inscription", "Email invalide.", false);
        } else if (!telOk(tel)) {
            message("retour-inscription", "Téléphone : 8 chiffres.", false);
        } else if (mdp.length < 6) {
            message("retour-inscription", "Mot de passe : 6 caractères minimum.", false);
        } else if (mdp !== confirmMdp) {
            message("retour-inscription", "Les mots de passe ne correspondent pas.", false);
        } else if (clients.some((c) => c.email === email)) {
            message("retour-inscription", "Cet email est déjà utilisé.", false);
        } else {
            clients.push({ nom, prenom, email, tel, mdp });
            sauver("clients", clients);
            formInscription.reset();
            message("retour-inscription", "Compte créé.", true);
        }
    });
}

// --- Connexion ---

const formConnexion = document.getElementById("form-connexion");

function majSession() {
    const prenom = sessionStorage.getItem("clientConnecte");
    const zone = document.getElementById("etat-session");
    const btn = document.getElementById("btn-deconnexion");

    if (prenom) {
        zone.textContent = "Connecté : " + prenom;
        btn.classList.remove("cache");
    } else {
        zone.textContent = "Non connecté.";
        btn.classList.add("cache");
    }
}

if (formConnexion) {
    formConnexion.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = val("login-email").toLowerCase();
        const mdp = document.getElementById("login-mdp").value;
        const client = lire("clients").find((c) => c.email === email && c.mdp === mdp);

        if (!client) {
            message("retour-connexion", "Identifiants incorrects.", false);
        } else {
            sessionStorage.setItem("clientConnecte", client.prenom);
            formConnexion.reset();
            message("retour-connexion", "Bienvenue " + client.prenom, true);
            majSession();
        }
    });

    document.getElementById("btn-deconnexion").addEventListener("click", () => {
        sessionStorage.removeItem("clientConnecte");
        document.getElementById("retour-connexion").className = "cache";
        majSession();
    });

    majSession();
}

// --- Réservation ---

const formReservation = document.getElementById("form-reservation");

function afficherReservations() {
    const corps = document.getElementById("liste-reservations");
    const filtre = val("recherche-reservation").toLowerCase();
    const reservations = lire("reservations");
    corps.innerHTML = "";

    reservations.forEach((r, index) => {
        if ((r.nom + " " + r.livre).toLowerCase().includes(filtre)) {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${r.nom}</td>
                <td>${r.livre}</td>
                <td>${r.date}</td>
                <td>${r.duree} jours</td>
                <td><button class="btn btn-sm btn-danger">Annuler</button></td>
            `;

            tr.querySelector("button").addEventListener("click", () => {
                reservations.splice(index, 1);
                sauver("reservations", reservations);
                afficherReservations();
            });

            corps.appendChild(tr);
        }
    });
}

if (formReservation) {
    const livreChoisi = sessionStorage.getItem("livreChoisi");
    if (livreChoisi) {
        document.getElementById("res-livre").value = livreChoisi;
    }

    document.getElementById("res-date").min = aujourdHui();

    formReservation.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = val("res-nom");
        const email = val("res-email");
        const livre = val("res-livre");
        const date = val("res-date");
        const duree = Number(val("res-duree"));

        if (nom.length < 3) {
            message("retour-reservation", "Nom trop court.", false);
        } else if (!emailOk(email)) {
            message("retour-reservation", "Email invalide.", false);
        } else if (!livre) {
            message("retour-reservation", "Choisissez un livre.", false);
        } else if (!date || date < aujourdHui()) {
            message("retour-reservation", "Date invalide.", false);
        } else if (!duree || duree < 1 || duree > 30) {
            message("retour-reservation", "Durée : entre 1 et 30 jours.", false);
        } else {
            const reservations = lire("reservations");
            reservations.push({ nom, email, livre, date, duree });
            sauver("reservations", reservations);
            formReservation.reset();
            sessionStorage.removeItem("livreChoisi");
            message("retour-reservation", "Réservation ajoutée.", true);
            afficherReservations();
        }
    });

    document.getElementById("recherche-reservation").addEventListener("input", afficherReservations);
    afficherReservations();
}
>>>>>>> 32a6e3b4770d5a2192402cbff21dd78301893539
