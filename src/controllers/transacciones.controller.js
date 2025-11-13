import { getConnection } from "../database/database.js";


const createTransaccion = async (req, res) => {
  try {
    const { cuenta_id, tipo, monto, concepto, cuenta_destino } = req.body;
    const connection = await getConnection();

    
    if (!cuenta_id || !tipo || !monto) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    
    if (tipo === "transferencia") {
      if (!cuenta_destino) {
        return res.status(400).json({ message: "Falta la cuenta destino" });
      }

     
      await connection.query(
        "UPDATE usuarios SET saldo = saldo - ? WHERE id = ?",
        [monto, cuenta_id]
      );

      
      const [destino] = await connection.query(
        "SELECT id FROM usuarios WHERE numero_cuenta = ?",
        [cuenta_destino]
      );

      if (destino.length > 0) {
        await connection.query(
          "UPDATE usuarios SET saldo = saldo + ? WHERE numero_cuenta = ?",
          [monto, cuenta_destino]
        );
      }

      
      await connection.query(
        "INSERT INTO transacciones (cuenta_id, tipo, monto, concepto) VALUES (?,?,?,?)",
        [cuenta_id, tipo, monto, concepto || "Transferencia"]
      );
    }

    
    if (tipo === "depósito") {
      await connection.query(
        "UPDATE usuarios SET saldo = saldo + ? WHERE id = ?",
        [monto, cuenta_id]
      );

      await connection.query(
        "INSERT INTO transacciones (cuenta_id, tipo, monto, concepto) VALUES (?,?,?,?)",
        [cuenta_id, tipo, monto, concepto || "Depósito"]
      );
    }

 
    if (tipo === "retiro") {
      await connection.query(
        "UPDATE usuarios SET saldo = saldo - ? WHERE id = ?",
        [monto, cuenta_id]
      );

      await connection.query(
        "INSERT INTO transacciones (cuenta_id, tipo, monto, concepto) VALUES (?,?,?,?)",
        [cuenta_id, tipo, monto, concepto || "Retiro"]
      );
    }

    res.json({ message: "Operación realizada con éxito" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error procesando transacción" });
  }
};


const getTransacciones = async (req, res) => {
  try {
    const { cuenta_id } = req.query;
    const connection = await getConnection();
    const [rows] = await connection.query(
      "SELECT id, cuenta_id, tipo, monto, concepto, fecha FROM transacciones WHERE cuenta_id = ? ORDER BY fecha DESC",
      [cuenta_id]
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error obteniendo transacciones" });
  }
};

export const methodsTransacciones = {
  createTransaccion,
  getTransacciones,
};
