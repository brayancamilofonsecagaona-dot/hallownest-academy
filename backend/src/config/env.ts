import "dotenv/config";

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

function jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (secret) return secret;
    if (isProduction) {
        throw new Error("JWT_SECRET es obligatorio en producción");
    }
    console.warn("⚠️  JWT_SECRET no definido: usando una clave solo para desarrollo");
    return "dev-only-secret-change-me";
}

export const env = {
    nodeEnv,
    isProduction,
    port: Number(process.env.PORT ?? 6505),
    frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
    db: {
        host: process.env.DB_HOST ?? "localhost",
        port: Number(process.env.DB_PORT ?? 3306),
        user: process.env.DB_USER ?? "root",
        password: process.env.DB_PASSWORD ?? "",
        name: process.env.DB_NAME ?? "hallownest_academy",
        synchronize: process.env.DB_SYNC !== "false",
        logging: process.env.DB_LOGGING === "true",
    },
    jwt: {
        secret: jwtSecret(),
        expiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
    },
    /** Opcional: habilita el login con Google verificando el ID token de Firebase. */
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
};
