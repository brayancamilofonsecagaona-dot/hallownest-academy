import "reflect-metadata";
import { env } from "./config/env";
import app from "./app";
import { AppDataSource } from "./db/conexion";

async function main() {
    try {
        await AppDataSource.initialize();
        console.log("✅ Base de datos conectada");

        app.listen(env.port, () => {
            console.log(`🚀 API en http://localhost:${env.port}`);
            console.log(`📚 Documentación en http://localhost:${env.port}/api/docs`);
        });
    } catch (err) {
        console.error("❌ No se pudo conectar a la base de datos:", err instanceof Error ? err.message : err);
        process.exit(1);
    }
}

main();
