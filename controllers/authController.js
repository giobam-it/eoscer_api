import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendWelcomeEmail } from "../utils/mailer.js";

// =======================================================
//                     REGISTRAZIONE
// =======================================================
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validazione campi obbligatori
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Tutti i campi sono obbligatori" });
    }

    // Controllo utente esistente
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email già registrata" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Creazione utente
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "cittadino", // default coerente
    });

    await newUser.save();

    // Email di benvenuto (non blocca la registrazione se fallisce)
    try {
      await sendWelcomeEmail(newUser.email, newUser.name);
    } catch (err) {
      console.error("❌ Errore invio email di benvenuto:", err);
    }

    return res.status(201).json({
      message: "Registrazione completata",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });

  } catch (err) {
    console.error("❌ Errore registrazione:", err);
    return res.status(500).json({ message: "Errore durante la registrazione" });
  }
};


// =======================================================
//                        LOGIN
// =======================================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validazione input
    if (!email || !password) {
      return res.status(400).json({ message: "Email e password obbligatorie" });
    }

    // Verifica utente
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Credenziali non valide" });
    }

    // Verifica password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Credenziali non valide" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Configurazione server non valida" });
    }

    // Generazione token JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log(`🔑 Login OK per ${user.email} (ruolo: ${user.role})`);

    return res.json({
      message: "Login effettuato con successo",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("❌ Errore login:", err);
    return res.status(500).json({ message: "Errore durante il login" });
  }
};
