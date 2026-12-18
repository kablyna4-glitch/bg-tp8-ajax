from flask import Flask, request, jsonify, make_response 
from flaskext.mysql import MySQL 

# Instanciation de l'application Flask (serveur web) (TP8 slide 23)
app = Flask(__name__)

# Création de l'instance du connecteur MySQL (reprise du TP7, TP8 slide 24)
mysql = MySQL()

# Paramètres de connexion à la base de données MySQL (identiques au TP7)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'   # Adresse du serveur MySQL
app.config['MYSQL_DATABASE_PORT'] = 3306          # Port d'écoute de MySQL
app.config['MYSQL_DATABASE_USER'] = 'root'        # Nom d'utilisateur MySQL
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'  # Mot de passe MySQL
app.config['MYSQL_DATABASE_DB'] = 'db_persons'    # Nom de la base de données contenant la table PERSON

# Initialisation du connecteur MySQL avec l'application Flask (reprise du TP7)
mysql.init_app(app)

# Endpoint 1 : CONSULTATION (SELECT) - GET /api/persons (TP8 slides 22-24)
# Retourne toutes les lignes de la table PERSON au format JSON (statut 200 OK)

@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD (TP8 slide 24)
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT pour récupérer toutes les personnes (TP8 slide 24)
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON : récupération des lignes et des noms de colonnes (TP8 slide 24)
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    # Fermeture du curseur après la lecture
    cursor.close()

    # Transformation de chaque tuple SQL en dictionnaire {colonne: valeur} pour générer le JSON (TP8 slide 24)
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON avec le code HTTP 200 OK (TP8 slides 22 et 24)
    return make_response(jsonify(json_data), 200)



# Endpoint 2 : INSERTION (INSERT) - POST /api/persons (TP8 slides 22, 23, 25)
# Insère une nouvelle personne et retourne son id au format JSON (statut 201 Created)

@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire envoyées dans le corps de la requête POST (TP8 slide 25)
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD (TP8 slide 25)
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID afin de calculer le nouvel identifiant (TP8 slide 25)
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    if max_ID is None:  # Sécurité si la table est vide
        max_ID = 0
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT pour ajouter la nouvelle ligne dans la table person (TP8 slide 25)
    req = "INSERT INTO person VALUES(" + new_ID + ", '" + nom + "', '" + prenom + "', " + points + ")"

    cursor.execute(req)
    # On confirme notre requête pour enregistrer l'insertion en base (TP8 slide 25)
    conn.commit()
    cursor.close()

    # Retourner l'ID de la personne créée en JSON avec le code HTTP 201 Created (TP8 slides 22 et 25)
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)

# Endpoint 3 : MISE A JOUR (UPDATE) - PUT /api/persons/<id> (TP8 slides 22, 23, 26)
# Met à jour la personne identifiée par <id> et retourne un message (statut 200 OK)

@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire envoyées dans le corps de la requête PUT (TP8 slide 26)
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD (TP8 slide 26)
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE pour modifier la ligne correspondant à id (TP8 slide 26)
    cursor.execute("UPDATE person set "
                   " nom='" + nom + "'"
                   ", prenom='" + prenom + "'"
                   ", points=" + points +
                   " where id=" + id)

    # On confirme notre requête pour enregistrer la modification en base (TP8 slide 26)
    conn.commit()
    cursor.close()

    # Confirmation de la mise à jour avec le code HTTP 200 OK (TP8 slides 22 et 26)
    return make_response("Record updated", 200)



# Endpoint 4 : SUPPRESSION (DELETE) - DELETE /api/persons/<id> (TP8 slides 22, 23, 27)
# Supprime la personne identifiée par <id> (statut 204 No Content)

@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD (TP8 slide 27)
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE pour supprimer la ligne correspondant à id (TP8 slide 27)
    cursor.execute("DELETE FROM person where id=" + id)
    # On confirme notre requête pour valider la suppression en base (TP8 slide 27)
    conn.commit()
    cursor.close()

    # Confirmation de la suppression avec le code HTTP 204 No Content (TP8 slides 22 et 27)
    return make_response("Record deleted", 204)


# Point d'entrée principal : lancement du serveur Flask sur le port 5000 (TP8 slide 23)
if __name__ == '__main__':
    app.run(port=5000, debug=True)