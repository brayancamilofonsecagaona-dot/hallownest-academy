import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Estudiante } from "../models/estudianteModel";
import { Profesor } from "../models/profesoresModel";
import { Curso } from "../models/cursoModel";
import { Usuario } from "../models/usuarioModel";

export const AppDataSource = new DataSource({
    type: "mysql",
    host: env.db.host,
    port: env.db.port,
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    logging: env.db.logging,
    synchronize: env.db.synchronize,
    entities: [Usuario, Estudiante, Profesor, Curso],
});
