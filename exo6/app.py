from flask import Flask, render_template, request, jsonify, make_response  # Modules Flask nécessaires pour la SPA et l'API REST
from flaskext.mysql import MySQL  # Connecteur Flask-MySQL

# Instanciation de l'application Flask
app = Flask(__name__)

# Création de l'instance du connecteur MySQL
mysql = MySQL()

# Configuration de la connexion MySQL (identique au TP7)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'      # Hôte MySQL
app.config['MYSQL_DATABASE_PORT'] = 3306             # Port MySQL
app.config['MYSQL_DATABASE_USER'] = 'root'           # Utilisateur MySQL
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'  # Mot de passe MySQL
app.config['MYSQL_DATABASE_DB'] = 'db_persons'       # Base de données cible

# Initialisation du connecteur MySQL avec Flask
mysql.init_app(app)


# Route "/" : Page unique de l'application SPA (TP8 slide 45)

@app.route('/')
def index():
    return render_template('index.html')

# Endpoint 1 : CONSULTATION (SELECT) - GET /api/persons (TP8 slide 24)

@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparation du JSON à partir des lignes et des en-têtes de colonnes
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    return make_response(jsonify(json_data), 200)

# Endpoint 2 : INSERTION (INSERT) - POST /api/persons (TP8 slide 25)

@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire envoyées en AJAX
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Calcul du nouvel id (max(id) + 1)
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    if max_ID is None:
        max_ID = 0
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT
    req = "INSERT INTO person VALUES(" + new_ID + ", '" + nom + "', '" + prenom + "', " + points + ")"

    cursor.execute(req)
    conn.commit()
    cursor.close()

    # Retour de l'id créé en JSON (statut 201 Created)
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)

# Endpoint 3 : MISE A JOUR (UPDATE) - PUT /api/persons/<id> (TP8 slide 26)
# Utilisé par le formulaire d'édition de l'Exo 6 (slide 83)

@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des nouvelles valeurs envoyées en PUT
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

    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)

# Endpoint 4 : SUPPRESSION (DELETE) - DELETE /api/persons/<id> (TP8 slide 27)
# Utilisé par le bouton Supprimer de l'Exo 6 (slide 70)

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


# Lancement du serveur Flask sur le port 5000
if __name__ == '__main__':
    app.run(port=5000, debug=True)
