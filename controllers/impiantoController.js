import Impianto from "../models/Impianto.js";

export const getImpianti = async (req, res) => {
  try {
    const impianti = await Impianto.find().populate("utente", "nome email ruolo");
    res.status(200).json(impianti);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
