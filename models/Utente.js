import mongoose from "mongoose";

const utenteSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true },
    cognome: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    ruolo: {
      type: String,
      enum: ["admin", "prosumer", "consumer"],
      default: "consumer",
    },
  },
  { timestamps: true, collection: "utentes" }
);

const Utente = mongoose.model("Utente", utenteSchema);

export default Utente;
