const lire = (cle) => JSON.parse(localStorage.getItem(cle) || "[]");
const sauver = (cle, data) => localStorage.setItem(cle, JSON.stringify(data));
const val = (id) => document.getElementById(id)?.value.trim() || "";

function afficherMessage(id, texte, ok) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = texte;
    el.className = ok ? "alert alert-success" : "alert alert-danger";
}

function emailOk(email) {
    return email.includes("@") && email.includes(".") && !email.includes(" ");
}

const telOk = (tel) => /^\d{8}$/.test(tel);

function aujourdHui() {
    const d = new Date();
    const mois = String(d.getMonth() + 1).padStart(2, "0");
    const jour = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mois}-${jour}`;
}

const recherche = document.getElementById("recherche");
if (recherche) {
    const livres = document.querySelectorAll(".livre");
    let categorie = "tous";

    function filtrer() {
        const mot = recherche.value.trim().toLowerCase();
        let trouves = 0;

        livres.forEach((livre) => {
            const titre = livre.querySelector("h3")?.textContent.toLowerCase() || "";
            const auteur = livre.querySelector(".auteur")?.textContent.toLowerCase() || "";
            const matchMot = titre.includes(mot) || auteur.includes(mot);
            const matchCat = categorie === "tous" || livre.dataset.categorie === categorie;

            const visible = matchMot && matchCat;
            livre.classList.toggle("cache", !visible);
            if (visible) trouves++;
        });

        document.getElementById("aucun-resultat")?.classList.toggle("cache", trouves > 0);
    }

    recherche.addEventListener("input", filtrer);
    document.getElementById("form-recherche")?.addEventListener("submit", (e) => {
        e.preventDefault();
        filtrer();
    });

    document.querySelectorAll(".categories button").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".categories button").forEach((b) => b.classList.remove("actif"));
            btn.classList.add("actif");
            categorie = btn.dataset.filtre || "tous";
            filtrer();
        });
    });

    livres.forEach((livre) => {
        const titre = livre.querySelector("h3")?.textContent || "";
        livre.querySelector(".btn-details")?.addEventListener("click", () => {
            livre.querySelector(".details")?.classList.toggle("cache");
        });
        livre.querySelector(".btn-reserver")?.addEventListener("click", () => {
            sessionStorage.setItem("livreChoisi", titre);
            window.location.href = "reservation.html";
        });
    });
}

const formContact = document.getElementById("form-contact");
if (formContact) {
    formContact.addEventListener("submit", (e) => {
        e.preventDefault();
        const nom = val("contact-nom");
        const email = val("contact-email");
        const sujet = val("contact-sujet");
        const msg = val("contact-message");

        if (nom.length < 3) return afficherMessage("retour-contact", "Nom trop court.", false);
        if (!emailOk(email)) return afficherMessage("retour-contact", "Email invalide.", false);
        if (!sujet) return afficherMessage("retour-contact", "Sujet obligatoire.", false);
        if (msg.length < 10) return afficherMessage("retour-contact", "Message trop court.", false);

        const messages = lire("messages");
        messages.push({ nom, email, sujet, message: msg, date: aujourdHui() });
        sauver("messages", messages);
        formContact.reset();
        afficherMessage("retour-contact", "Message envoyé.", true);
    });
}

const formInscription = document.getElementById("form-inscription");
if (formInscription) {
    formInscription.addEventListener("submit", (e) => {
        e.preventDefault();
        const nom = val("nom");
        const prenom = val("prenom");
        const email = val("email").toLowerCase();
        const tel = val("tel");
        const mdp = document.getElementById("mdp")?.value || "";
        const confirmMdp = document.getElementById("mdp-confirmation")?.value || "";
        const clients = lire("clients");

        if (nom.length < 2 || prenom.length < 2) return afficherMessage("retour-inscription", "Nom et prénom obligatoires.", false);
        if (!emailOk(email)) return afficherMessage("retour-inscription", "Email invalide.", false);
        if (!telOk(tel)) return afficherMessage("retour-inscription", "Téléphone : 8 chiffres.", false);
        if (mdp.length < 6) return afficherMessage("retour-inscription", "Mot de passe : 6 caractères minimum.", false);
        if (mdp !== confirmMdp) return afficherMessage("retour-inscription", "Les mots de passe ne correspondent pas.", false);
        if (clients.some((c) => c.email === email)) return afficherMessage("retour-inscription", "Cet email est déjà utilisé.", false);

        clients.push({ nom, prenom, email, tel, mdp });
        sauver("clients", clients);
        formInscription.reset();
        afficherMessage("retour-inscription", "Compte créé.", true);
    });
}

const formConnexion = document.getElementById("form-connexion");
if (formConnexion) {
    const majSession = () => {
        const prenom = sessionStorage.getItem("clientConnecte");
        const zone = document.getElementById("etat-session");
        const btn = document.getElementById("btn-deconnexion");
        if (!zone) return;

        zone.textContent = prenom ? `Connecté : ${prenom}` : "Non connecté.";
        btn?.classList.toggle("cache", !prenom);
    };

    formConnexion.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = val("login-email").toLowerCase();
        const mdp = document.getElementById("login-mdp")?.value || "";
        const client = lire("clients").find((c) => c.email === email && c.mdp === mdp);

        if (!client) {
            return afficherMessage("retour-connexion", "Identifiants incorrects.", false);
        }

        sessionStorage.setItem("clientConnecte", client.prenom);
        formConnexion.reset();
        afficherMessage("retour-connexion", `Bienvenue ${client.prenom}`, true);
        majSession();
    });

    document.getElementById("btn-deconnexion")?.addEventListener("click", () => {
        sessionStorage.removeItem("clientConnecte");
        const retour = document.getElementById("retour-connexion");
        if (retour) {
            retour.textContent = "";
            retour.className = "cache";
        }
        majSession();
    });

    majSession();
}

const formReservation = document.getElementById("form-reservation");
if (formReservation) {
    const corps = document.getElementById("liste-reservations");
    const resLivre = document.getElementById("res-livre");
    const resDate = document.getElementById("res-date");

    const livreChoisi = sessionStorage.getItem("livreChoisi");
    if (livreChoisi && resLivre) resLivre.value = livreChoisi;
    if (resDate) resDate.min = aujourdHui();

    function afficherReservations() {
        if (!corps) return;
        const filtre = val("recherche-reservation").toLowerCase();
        const reservations = lire("reservations");
        corps.innerHTML = "";

        reservations.forEach((r, index) => {
            if (!`${r.nom} ${r.livre}`.toLowerCase().includes(filtre)) return;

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
        });
    }

    formReservation.addEventListener("submit", (e) => {
        e.preventDefault();
        const nom = val("res-nom");
        const email = val("res-email");
        const livre = val("res-livre");
        const date = val("res-date");
        const duree = Number(val("res-duree"));

        if (nom.length < 3) return afficherMessage("retour-reservation", "Nom trop court.", false);
        if (!emailOk(email)) return afficherMessage("retour-reservation", "Email invalide.", false);
        if (!livre) return afficherMessage("retour-reservation", "Choisissez un livre.", false);
        if (!date || date < aujourdHui()) return afficherMessage("retour-reservation", "Date invalide.", false);
        if (!Number.isInteger(duree) || duree < 1 || duree > 30) return afficherMessage("retour-reservation", "Durée : entre 1 et 30 jours.", false);

        const reservations = lire("reservations");
        reservations.push({ nom, email, livre, date, duree });
        sauver("reservations", reservations);
        formReservation.reset();
        sessionStorage.removeItem("livreChoisi");
        afficherMessage("retour-reservation", "Réservation ajoutée.", true);
        afficherReservations();
    });

    document.getElementById("recherche-reservation")?.addEventListener("input", afficherReservations);
    afficherReservations();
}
