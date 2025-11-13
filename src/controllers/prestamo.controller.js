import { getConnection } from "../database/database.js";

const crearSolicitud = async (req, res) => {
  try {
    const { usuario_id, monto, plazo } = req.body;
    if (!usuario_id || !monto || !plazo) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    const connection = await getConnection();

    const cuota_valor = Number(monto) / Number(plazo);
    const estado = monto <= 1000000 ? "aprobado" : "pendiente";

    const data = {
      usuario_id,
      monto,
      plazo,
      estado,
      saldo_pendiente: monto,
      cuota_valor,
      cuotas_pagadas: 0,
      fecha_aprobacion: estado === "aprobado" ? new Date() : null,
    };

    await connection.query("INSERT INTO solicitud_credito SET ?", [data]);

    res.json({ message: "Solicitud creada", estado });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error creando solicitud" });
  }
};

const listarSolicitudes = async (req, res) => {
  try {
    const { usuario_id } = req.query;
    const connection = await getConnection();

    let query = "SELECT * FROM solicitud_credito";
    const params = [];

    if (usuario_id) {
      query += " WHERE usuario_id = ?";
      params.push(usuario_id);
    }

    const [rows] = await connection.query(query, params);
    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error listando solicitudes" });
  }
};

const pagarCuota = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await getConnection();

    const [rows] = await connection.query(
      "SELECT * FROM solicitud_credito WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Crédito no encontrado" });
    }

    const credito = rows[0];

    if (credito.estado !== "aprobado") {
      return res
        .status(400)
        .json({ message: "Solo se pueden pagar créditos aprobados" });
    }

    if (Number(credito.saldo_pendiente) <= 0) {
      return res.json({ message: "El crédito ya está pagado" });
    }

    let nuevoSaldo =
      Number(credito.saldo_pendiente) - Number(credito.cuota_valor);
    let nuevasCuotasPagadas = Number(credito.cuotas_pagadas) + 1;
    let nuevoEstado = "aprobado";

    if (nuevoSaldo <= 0) {
      nuevoSaldo = 0;
      nuevoEstado = "finalizado";
    }

    await connection.query(
      `
      UPDATE solicitud_credito
      SET saldo_pendiente = ?,
          cuotas_pagadas = ?,
          estado = ?
      WHERE id = ?
      `,
      [nuevoSaldo, nuevasCuotasPagadas, nuevoEstado, id]
    );

    res.json({
      message: "Cuota pagada",
      saldo_pendiente: nuevoSaldo,
      estado: nuevoEstado,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error pagando cuota" });
  }
};

export const methodsCreditos = {
  crearSolicitud,
  listarSolicitudes,
  pagarCuota,
};
