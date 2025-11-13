import { Router } from "express";
import { methodsUsers } from "../controllers/usuarios.controller.js";

const router = Router();

router.post("/api/usuarios", methodsUsers.createUser);
router.post("/api/login", methodsUsers.login);
router.get("/api/usuarios", methodsUsers.getUsuarios);
router.delete("/api/usuarios/:id", methodsUsers.deleteUser);


export default router;
