# Exo 2 : Single Page App avec AJAX - slides 8 à 20
import json
from flask import Flask, render_template, Response
app = Flask(__name__)

persons = [
    {"id": 1, "nom": "JOHN",   "prenom": "DOE",     "points": 15},
    {"id": 2, "nom": "BOB",    "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH",   "points": 13},
]
@app.route('/')
def index():
    return render_template('index.html')

# La route ne renvoie plus une page HTML mais uniquement des DONNÉES (JSON)
@app.route('/getData')
def doGetData():
    # json.dumps transforme la liste de dictionnaires Python en texte JSON
    persons_JSON = json.dumps(persons)
    # mimetype JSON : indique au navigateur que le contenu est du JSON
    return persons_JSON

if __name__ == '__main__':
    app.run(port=5000, debug=True)