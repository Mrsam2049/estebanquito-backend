import { getConnection } from "../database/database.js";

const getReporteUsuario = async (req, res) => {
  try {
    const { usuarioId } = req.params;
    const connection = await getConnection();


    const [rowsTrans] = await connection.query(
      `
      SELECT
        SUM(
          CASE 
            WHEN tipo IN ('depósito','deposito','ingreso') THEN monto 
            ELSE 0 
          END
        ) AS total_ingresos,
        SUM(
          CASE 
            WHEN tipo IN ('transferencia','retiro','egreso') THEN monto 
            ELSE 0 
          END
        ) AS total_egresos
      FROM transacciones
      WHERE cuenta_id = ?
      `,
      [usuarioId]
    );

  
    const [rowsDeuda] = await connection.query(
      `
      SELECT
        SUM(saldo_pendiente) AS total_deudas
      FROM solicitud_credito
      WHERE usuario_id = ? AND estado = 'aprobado'
      `,
      [usuarioId]
    );

    const trans = rowsTrans[0] || {};
    const deuda = rowsDeuda[0] || {};

    res.json({
      usuario_id: Number(usuarioId),
      total_ingresos: Number(trans.total_ingresos || 0),
      total_egresos: Number(trans.total_egresos || 0),
      total_deudas: Number(deuda.total_deudas || 0),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error obteniendo reporte" });
  }
};

export const methodsReportes = {
  getReporteUsuario,
};
