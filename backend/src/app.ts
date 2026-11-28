import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env";
import { swaggerSpec } from "./config/swagger";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import routes from "./routes";

const app: Application = express();

app.use(helmet());
app.use(
    cors({
        origin: env.frontendUrl.split(",").map((o) => o.trim()),
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json({ limit: "100kb" }));
if (!env.isProduction) app.use(morgan("dev"));

app.get("/", (_req, res) => {
    res.json({
        name: "Hallownest Academy API",
        version: "2.0.0",
        docs: "/api/docs",
    });
});

// Swagger UI necesita relajar la CSP de helmet solo en esta ruta
app.use(
    "/api/docs",
    helmet({ contentSecurityPolicy: false }),
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, { customSiteTitle: "Hallownest Academy API" })
);

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
