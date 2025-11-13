import mysql from "mysql2/promise";
import config from "../config.js";

let connection; 

const getConnection = async () => {
  if (!connection) {
    connection = await mysql.createConnection({
      host: config.dbHost,
      user: config.dbUser,
      password: config.dbPassword,
      database: config.dbName,
      port: config.dbPort,
    });
    console.log(" Conectado a MySQL");
  }
  return connection;
};

export { getConnection };