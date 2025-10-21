import mongoose from "mongoose";

const impiantoSchema = new mongoose.Schema(
  {
    utente: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    codicePOD: { type: String, required: true },
    comune: { type: String, required: true },
    indirizzo: { type: String, required: true },
    potenza_kWp: { type: Number, required: true },
    produzione_kWh_annua: { type: Number, default: 0 },
    tipo: { type: String, enum: ["Prosumer", "Consumer", "Altro"], required: true },
    stato: { type: String, enum: ["Attivo", "Inattivo"], default: "Attivo" },
    coordinate: {
      latitudine: { type: Number, default: null },
      longitudine: { type: Number, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Impianto", impiantoSchema);
