import { getConnection } from "../database/database.js";

const generarNumeroCuenta = () => {
 
  const rnd = Math.floor(1000000000 + Math.random() * 9000000000);
  return String(rnd);
};
const createUser = async (req, res) => {
  try {
    const { nombre, email, password, tipo_cuenta } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    
    let tipoCuentaFinal = tipo_cuenta;
    if (tipoCuentaFinal && !["ahorros", "corriente"].includes(tipoCuentaFinal)) {
      return res.status(400).json({ message: "Tipo de cuenta inválido" });
    }
    
    const numero_cuenta = generarNumeroCuenta();

    const connection = await getConnection();

    
    const [existe] = await connection.query(
      "SELECT id FROM usuarios WHERE email = ?",
      [email]
    );
    if (existe.length > 0) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

   
    const data = {
      nombre,
      email,
      password, 
      numero_cuenta,
    
      ...(tipoCuentaFinal ? { tipo_cuenta: tipoCuentaFinal } : {}),
      saldo: 0,
    };

    await connection.query("INSERT INTO usuarios SET ?", [data]);

    res.json({
      message: "Usuario creado",
      usuario: {
        nombre,
        email,
        numero_cuenta,
        tipo_cuenta: tipoCuentaFinal || "ahorros",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error creando usuario" });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const connection = await getConnection();

    const [rows] = await connection.query(
      "SELECT id, nombre, email, saldo, numero_cuenta FROM usuarios WHERE email = ? AND password = ?",
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }


    res.json({
      message: "OK",
      user: rows[0],
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error en el servidor" });
  }
};


const getUsuarios = async (req, res) => {
  try {
    const connection = await getConnection();
    const [rows] = await connection.query(
      "SELECT id, nombre, email, numero_cuenta, tipo_cuenta, saldo FROM usuarios"
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};


const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await getConnection();
    await connection.query("DELETE FROM usuarios WHERE id = ?", [id]);
    res.json({ message: "Usuario eliminado" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error en el servidor" });
  }
};



export const methodsUsers = {
  createUser,
  login,
  getUsuarios,
  deleteUser,
};