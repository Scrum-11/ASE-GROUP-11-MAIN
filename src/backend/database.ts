import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config({ path: ".env.local" });

const useSsl = process.env.DB_SSL?.trim().toLowerCase() === "true";

const pool = mysql.createPool({
    host: process.env.DB_HOST || "db",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "engagetrack",
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    enableKeepAlive: true,
    ...(useSsl
        ? { ssl: { rejectUnauthorized: false } }
        : { allowPublicKeyRetrieval: true }),
});

export default pool;