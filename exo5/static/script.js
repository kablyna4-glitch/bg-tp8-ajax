// Variables globales de suivi du tableau
var lignes = 0;         // Nombre total de lignes affichées
var total_points = 0;   // Somme totale des points affichés
var persons = [];       // Tableau JS des personnes récupérées
var httpRequest;        // Objet XMLHttpRequest utilisé pour les requêtes AJAX



// Fonction d'initialisation appelée au chargement de la page (TP8 slide 58)
// Charge automatiquement les données sans avoir à cliquer sur Actualiser

function init() {
    getPersons();
}

// Appel de init() au chargement du script (TP8 slide 58)
init();

// Fonction déclenchée par le bouton "Actualiser" (TP8 slide 48)

function actualiser() {
    // getPersons va récupérer les données du Serveur
    getPersons();
}

// Requête AJAX GET /api/persons pour récupérer la liste des personnes (TP8 slide 49)

function getPersons() {
    // Requête AJAX get Persons
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}



// Callback exécuté lorsque la réponse de GET /api/persons arrive (TP8 slides 50 et 55)

function doAfficherPersons() {
    // Etape 1 : Vérifier que la requête est entièrement terminée (TP8 slide 50)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2 : Traiter la réponse si le statut HTTP est 200 OK
        if (httpRequest.status === 200) {

            // Récupérer l'élément tableau et supprimer les anciennes lignes pour éviter l'accumulation (TP8 slide 55)
            const table = document.getElementsByTagName("table")[0];
            // Utilisation de Array.from pour éviter les problèmes de collection dynamique lors de remove()
            const rows = Array.from(table.getElementsByClassName("row"));
            for (const row of rows) {
                row.remove(); // Supprimer les lignes existantes
            }

            // Réinitialiser les compteurs et le tableau local avant de réinsérer (TP8 slide 55)
            lignes = 0;
            total_points = 0;
            persons = [];

            // Etape 3 : Extraire le contenu de la réponse (JSON) (TP8 slide 50)
            const reponse = httpRequest.responseText;

            // Etape 4 : Parser le texte JSON en tableau JS nommé persons
            const data = JSON.parse(reponse);

            // Etape 5 : Parcourir le tableau et mettre à jour le DOM (TP8 slide 50)
            for (const person of data) {
                // On passe person.id en plus de nom, prenom, points (TP8 slides 50-52)
                doInsert(person.id, person.nom, person.prenom, person.points);
                persons.push(person);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}
// Insère une personne dans le tableau HTML et met à jour les totaux (TP8 slide 52)

function doInsert(id, nom, prenom, points) {
    lignes++;
    // num = lignes; // Ligne commentée : on utilise désormais l'id de la base de données (TP8 slide 52)
    total_points = total_points + Number(points);

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}


// Crée et ajoute une ligne <tr class="row"> dans le tableau HTML

function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    // Création des 5 cellules de la ligne
    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");

    // Remplissage des valeurs
    col1.innerText = id;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Case à cocher dans la colonne Select
    const chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.appendChild(chk);

    // Attribution des classes CSS pour le style et les largeurs
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");

    // Ajout des colonnes à la ligne puis de la ligne au tableau
    row.appendChild(col1);
    row.appendChild(col2);
    row.appendChild(col3);
    row.appendChild(col4);
    row.appendChild(col5);

    table.appendChild(row);
}



// Met à jour la zone de résumé (nombre de lignes et total des points)

function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Totale point(s)= " + total_points;
}


// Fonction déclenchée par le bouton "Ajouter" : envoie un POST AJAX (TP8 slide 63)

function doNewData() {
    // Récupération des éléments du formulaire
    const elt_nom    = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    // Lecture et validation des valeurs saisies
    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // Requête AJAX POST vers /api/persons (TP8 slide 63)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");
        // Préciser le type de contenu envoyé : format formulaire URL-encodé
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme exécutée lors de la réception de la réponse (TP8 slide 63)
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                const resp = JSON.parse(httpRequest.response);
                // Récupérer l'id généré par la base de données
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        // Construction des données du formulaire et envoi
        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + encodeURIComponent(points);

        httpRequest.send(data);

        // Réinitialisation des champs du formulaire
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}
