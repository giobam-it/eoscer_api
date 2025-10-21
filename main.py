from fastapi import FastAPI, Body
from pymongo import MongoClient
from bson import ObjectId

app = FastAPI(title="EOS CER API")

# Connessione a MongoDB locale
client = MongoClient("mongodb://localhost:27017")
db = client["eoscer"]
collection = db["database_eos"]

# --- Endpoint 1: elenco utenti ---
@app.get("/utenti")
def lista_utenti():
    utenti = list(collection.find({}, {"_id": 0, "COGNOME": 1, "NOME": 1, "MAIL": 1, "ID_CABINA": 1}))
    return {"totale": len(utenti), "utenti": utenti}

# --- Endpoint 2: inserisci nuovo record ---
@app.post("/inserisci")
def inserisci(dati: dict = Body(...)):
    collection.insert_one(dati)
    return {"status": "ok", "inserito": dati}

# --- Endpoint 3: riepilogo per cabina ---
@app.get("/cabine")
def riepilogo_cabine():
    pipeline = [
        {"$group": {"_id": "$ID_CABINA", "emails": {"$addToSet": "$MAIL"}, "totale": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    cabine = list(collection.aggregate(pipeline))
    return {"cabine": cabine}
