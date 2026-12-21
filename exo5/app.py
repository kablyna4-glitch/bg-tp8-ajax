from flask import Flask, render_template, request, jsonify, make_response  
from flaskext.mysql import MySQL 

# Instanciation de l'application Flask (serveur web)
app = Flask(__name__)

# Création de l'instance du connecteur MySQL
mysql = MySQL()

# Paramètres de connexion à la base de données MySQL (identiques au TP7)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'      # Adresse du serveur MySQL
app.config['MYSQL_DATABASE_PORT'] = 3306             # Port d'écoute de MySQL
app.config['MYSQL_DATABASE_USER'] = 'root'           # Utilisateur MySQL
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'  # Mot de passe MySQL
app.config['MYSQL_DATABASE_DB'] = 'db_persons'       # Base de données contenant la table PERSON

# Initialisation du connecteur MySQL avec l'application Flask
mysql.init_app(app)
# Route "/" : Point d'entrée de la Single Page App (TP8 slide 45)
# Retourne la page HTML unique index.html (les données seront chargées en AJAX)

def index():
    return render_template('index.html')

# Endpoint 1 : CONSULTATION (SELECT) - GET /api/persons (TP8 slide 24)
# Retourne toutes les lignes de la table PERSON au format JSON (statut 200)

@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON : récupération des données et des noms de colonnes
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    # Fermeture du curseur
    cursor.close()

    # Conversion de chaque tuple SQL en dictionnaire
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON avec le statut 200 OK
    return make_response(jsonify(json_data), 200)

# Endpoint 2 : INSERTION (INSERT) - POST /api/persons (TP8 slide 25)
# Insère une nouvelle personne et retourne son id en JSON (statut 201)

@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données envoyées par AJAX (application/x-www-form-urlencoded)
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID pour calculer le nouvel identifiant
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    if max_ID is None:  # Sécurité si la table est vide
        max_ID = 0
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT
    req = "INSERT INTO person VALUES(" + new_ID + ", '" + nom + "', '" + prenom + "', " + points + ")"

    cursor.execute(req)
    # Confirmation de la transaction SQL
    conn.commit()
    cursor.close()

    # Retourner l'ID de la personne créée (utilisé par doNewData en JS, slide 63)
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)



# Endpoint 3 : MISE A JOUR (UPDATE) - PUT /api/persons/<id> (TP8 slide 26)

@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données envoyées dans le corps de la requête PUT
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE
    cursor.execute("UPDATE person set "
                   " nom='" + nom + "'"
                   ", prenom='" + prenom + "'"
                   ", points=" + points +
                   " where id=" + id)

    # Confirmation de la modification
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)



# Endpoint 4 : SUPPRESSION (DELETE) - DELETE /api/persons/<id> (TP8 slide 27)

@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE
    cursor.execute("DELETE FROM person where id=" + id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


# Lancement du serveur Flask sur le port 5000 (TP8 slide 23)
if __name__ == '__main__':
    app.run(port=5000, debug=True)
