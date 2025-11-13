import { Router } from "express";
import { methodsTransacciones } from "../controllers/transacciones.controller.js";

const router = Router();

router.post("/api/transacciones", methodsTransacciones.createTransaccion);
router.get("/api/transacciones", methodsTransacciones.getTransacciones);

export default router;
