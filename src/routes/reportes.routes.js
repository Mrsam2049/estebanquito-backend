import { Router } from "express";
import { methodsReportes } from "../controllers/reportes.controller.js";


const router = Router();

router.get("/api/reportes/:usuarioId", methodsReportes.getReporteUsuario);

export default router;
