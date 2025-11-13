import { Router } from "express";
import { methodsCreditos } from "../controllers/prestamo.controller.js";

const router = Router();

router.post("/api/creditos", methodsCreditos.crearSolicitud);
router.get("/api/creditos", methodsCreditos.listarSolicitudes);
router.put("/api/creditos/pagar/:id", methodsCreditos.pagarCuota);

export default router;

