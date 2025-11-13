
import express from "express";
import cors from "cors";
import router from "./routes/usuarios.routes.js";

import transaccionesRouter from "./routes/transacciones.routes.js";
import reportesRouter from "./routes/reportes.routes.js";





import prestamosRouter from "./routes/prestamo.router.js";



const app = express();

app.set("port",3000);

app.use(
  cors({
    origin: "http://localhost:5173", 
  })
);

app.use(express.json());

app.use(router);
app.use(transaccionesRouter);
app.use(reportesRouter);
app.use(prestamosRouter); 


app.get("/", (req, res) => {
  res.send("API Estebanquito funcionando");
});



export default app;
