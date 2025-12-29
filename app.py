from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from werkzeug.security import generate_password_hash, check_password_hash
import cv2
import numpy as np
from pymongo import MongoClient
import os
import secrets
from datetime import datetime


# ------------------ APP SETUP ------------------

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)

# ------------------ DATABASE -------------------

client = MongoClient("mongodb://localhost:27017/")
db = client["bank_face_auth"]
users = db["users"]
contacts = db["contacts"]


# ------------------ PATHS ----------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FACE_DIR = os.path.join(BASE_DIR, "face_data")
os.makedirs(FACE_DIR, exist_ok=True)

# ------------------ OPENCV ---------------------

cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

def detect_single_face(gray):
    faces = cascade.detectMultiScale(gray, 1.3, 5)
    if len(faces) != 1:
        return None
    x, y, w, h = faces[0]
    return gray[y:y+h, x:x+w]

def train_model(username):
    images = []
    labels = []

    user_folder = os.path.join(FACE_DIR, username)
    for file in os.listdir(user_folder):
        path = os.path.join(user_folder, file)
        img = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
        images.append(img)
        labels.append(0)

    model = cv2.face.LBPHFaceRecognizer_create()
    model.train(images, np.array(labels))
    model.save(os.path.join(user_folder, "model.yml"))

# ------------------ ROUTES ---------------------

@app.route("/")
def index():
    return render_template("home.html")

@app.route("/signup")
def signup_page():
    return render_template("signup.html")

@app.route("/authentication_page")
def authentication_page():
    return render_template("authentication.html")

@app.route("/contact")
def contact():
    return render_template("contact.html")

@app.route("/pcalc")
def personal_loan_calculator():
    return render_template("pcalc.html")

@app.route("/gcalc")
def gold_loan_calculator():
    return render_template("gcalc.html")

@app.route("/contact", methods=["GET", "POST"])
def contact_page():
    if request.method == "POST":
        name = request.form.get("name")
        email = request.form.get("email")
        message = request.form.get("message")

        if not name or not email or not message:
            return jsonify({"message": "All fields are required"}), 400

        contacts.insert_one({
            "name": name,
            "email": email,
            "message": message,
            "created_at": datetime.utcnow()
        })

        return render_template("contact.html", success=True)

    return render_template("contact.html")


# ------------------ SIGNUP ---------------------

@app.route("/add_face", methods=["POST"])
def add_face():
    username = request.form.get("signup-username")
    password = request.form.get("signup-password")
    image = request.files.get("image")

    if not username or not password or not image:
        return jsonify({"message": "Missing fields"}), 400

    if users.find_one({"username": username}):
        return jsonify({"message": "User already exists"}), 400

    user_folder = os.path.join(FACE_DIR, username)
    os.makedirs(user_folder, exist_ok=True)

    frame = cv2.imdecode(np.frombuffer(image.read(), np.uint8), cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    face = detect_single_face(gray)
    if face is None:
        return jsonify({"message": "Exactly one face required"}), 400

    count = len(os.listdir(user_folder))
    cv2.imwrite(os.path.join(user_folder, f"{count}.jpg"), face)

    if count + 1 == 10:
        train_model(username)
        users.insert_one({
            "username": username,
            "password": generate_password_hash(password)
        })
        return jsonify({"message": "Face enrollment completed"})

    return jsonify({"message": f"Captured {count + 1}/10 images"})

# ------------------ LOGIN ----------------------

@app.route("/authenticate", methods=["POST"])
def authenticate():
    username = request.form.get("login-username")
    password = request.form.get("login-password")
    image = request.files.get("image")

    user = users.find_one({"username": username})
    if not user or not check_password_hash(user["password"], password):
        return jsonify({"message": "Invalid credentials"}), 401

    model_path = os.path.join(FACE_DIR, username, "model.yml")
    if not os.path.exists(model_path):
        return jsonify({"message": "Face not enrolled"}), 400

    model = cv2.face.LBPHFaceRecognizer_create()
    model.read(model_path)

    frame = cv2.imdecode(np.frombuffer(image.read(), np.uint8), cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    face = detect_single_face(gray)
    if face is None:
        return jsonify({"message": "Exactly one face required"}), 400

    _, confidence = model.predict(face)

    if confidence < 60:
        session["username"] = username
        return jsonify({"message": "Login successful"})

    return jsonify({"message": "Face mismatch"}), 401

# ------------------ USER DASHBOARD -------------

@app.route("/user")
def user_page():
    if "username" not in session:
        return redirect(url_for("authentication_page"))
    return render_template("user.html", username=session["username"])

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("index"))

# ------------------ RUN ------------------------

if __name__ == "__main__":
    app.run(debug=True)
