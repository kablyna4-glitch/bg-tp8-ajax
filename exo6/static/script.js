

// Variables globales de suivi du tableau
var lignes = 0;         // Nombre total de lignes affichées
var total_points = 0;   // Somme totale des points affichés
var persons = [];       // Tableau JS synchronisé avec les données affichées
var httpRequest;        // Objet XMLHttpRequest pour les appels AJAX

function init() {
    getPersons();
}

init();

// Bouton Actualiser : recharge les données depuis le serveur (TP8 slide 48)

function actualiser() {
    getPersons();
}

// Requête AJAX GET /api/persons (TP8 slide 49)

function getPersons() {
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

// Affichage des personnes reçues en JSON (TP8 slides 50 et 55)

function doAfficherPersons() {
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        if (httpRequest.status === 200) {
            // Supprimer les anciennes lignes pour éviter l'accumulation (TP8 slide 55)
            const table = document.getElementsByTagName("table")[0];
            const rows = Array.from(table.getElementsByClassName("row"));
            for (const row of rows) {
                row.remove();
            }

            // Réinitialiser les compteurs et le tableau local
            lignes = 0;
            total_points = 0;
            persons = [];

            // Parser la réponse JSON et insérer chaque personne dans le tableau HTML
            const reponse = httpRequest.responseText;
            const data = JSON.parse(reponse);

            for (const person of data) {
                doInsert(person.id, person.nom, person.prenom, person.points);
                persons.push(person);
            }
        } else {
            alert('Petit soucis');
        }
    }
}


// Insère une personne dans le DOM et met à jour les totaux (TP8 slide 52)

function doInsert(id, nom, prenom, points) {
    lignes++;
    total_points = total_points + Number(points);

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}


// Dessine une ligne <tr class="row"> avec 6 colonnes dont le bouton Edit (TP8 slide 74)

function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    // Création des 6 cellules (N°, Nom, Prénom, Points, Select, Edit)
    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
    const col6 = document.createElement("td");

    col1.innerText = id;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Case à cocher pour la sélection (colonne 5)
    const chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.appendChild(chk);

    // Créer le bouton Edit (colonne 6) (TP8 slide 74)
    var btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit"; // Remplir son texte
    btnEdit.onclick = function () { // Associer l'événement onclick
        editRow(btnEdit);         // Passer le bouton lui-même pour remonter au parent (tr)
    };
    col6.appendChild(btnEdit);

    // Classes CSS des 6 colonnes
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    row.appendChild(col1);
    row.appendChild(col2);
    row.appendChild(col3);
    row.appendChild(col4);
    row.appendChild(col5);
    row.appendChild(col6);

    table.appendChild(row);
}

// Met à jour la barre de résumé (nombre de lignes et total des points)

function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Totale point(s)= " + total_points;
}

// Bouton Ajouter : ajoute une personne via POST /api/persons (TP8 slide 63)

function doNewData() {
    const elt_nom    = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                const resp = JSON.parse(httpRequest.response);
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + encodeURIComponent(points);

        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}



// Bouton Console Tableau : affiche le tableau JS dans la console (TP8 slide 67)

function consoleTableau() {
    console.log(persons);
}


// Bouton Supprimer : supprime les lignes cochées du DOM et de la BD (TP8 slide 70)

function deleteRow() {
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        const table = document.getElementsByTagName("table")[0];
        const rows = table.getElementsByClassName("row");
        let i = 0;

        while (i < rows.length) {
            // La case à cocher se trouve dans la 5ème colonne (index 4 : Select)
            if (rows[i].childNodes[4].firstChild.checked) {
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Récupérer la valeur de la première colonne (id) et supprimer en BD via AJAX
                const id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id);

                rows[i].remove();
                persons.splice(i, 1);
                i--;
                lignes--;
            }
            i++;
        }

        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}



// Envoie la requête AJAX DELETE /api/persons/<id> (TP8 slide 70)

function deletePerson(id) {
    // Chaque suppression utilise son propre objet XMLHttpRequest pour supporter la suppression multiple
    const req = new XMLHttpRequest();
    req.open('DELETE', '/api/persons/' + id);
    req.send();
}


// Bouton Edit d'une ligne : affiche et pré-remplit le formulaire d'édition (TP8 slide 77)

function editRow(btnEdit) {
    // Afficher le formulaire d'édition et masquer le formulaire d'ajout
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;

    // Récupérer la ligne <tr> en remontant les parents du bouton Edit (td -> tr)
    const tr = btnEdit.parentNode.parentNode;

    // Récupérer les colonnes de la ligne
    const td_id     = tr.childNodes[0];
    const td_nom    = tr.childNodes[1];
    const td_prenom = tr.childNodes[2];
    const td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Pré-remplir le formulaire d'édition avec les valeurs de la ligne sélectionnée
    elt_id.value     = td_id.innerText;
    elt_nom.value    = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}


// Bouton Annuler du formulaire d'édition : revient à l'état initial (TP8 slide 80)

function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// Bouton Edit du formulaire d'édition : envoie PUT /api/persons/<id> (TP8 slide 83)

function doEditData() {
    // Récupérer les champs du formulaire d'édition
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Récupérer leurs valeurs
    const id     = elt_id.value;
    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // Envoyer la requête PUT avec les nouvelles valeurs (TP8 slide 83)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "/api/persons/" + id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Une fois la requête terminée avec succès, recharger les données du tableau
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === XMLHttpRequest.DONE && httpRequest.status === 200) {
                actualiser();
            }
        };

        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + encodeURIComponent(points);

        httpRequest.send(data);

        // Réinitialiser les champs et masquer le formulaire d'édition
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}
