/**
 * Carga datos de ejemplo: un usuario admin, un usuario normal,
 * profesores, estudiantes y cursos con temática de Hallownest.
 *
 *   npm run seed
 */
import "reflect-metadata";
import bcrypt from "bcryptjs";
import { AppDataSource } from "./db/conexion";
import { Usuario } from "./models/usuarioModel";
import { Profesor } from "./models/profesoresModel";
import { Estudiante } from "./models/estudianteModel";
import { Curso } from "./models/cursoModel";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@hallownest.dev";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin123";

const profesores = [
    { dni: "10000001", nombre: "Quirrel", apellido: "Errante", email: "quirrel@hallownest.dev", profesion: "Historiador", telefono: "3001112233" },
    { dni: "10000002", nombre: "Sly", apellido: "Maestro", email: "sly@hallownest.dev", profesion: "Maestro del aguijón", telefono: "3002223344" },
    { dni: "10000003", nombre: "Monomon", apellido: "La Maestra", email: "monomon@hallownest.dev", profesion: "Investigadora", telefono: "3003334455" },
    { dni: "10000004", nombre: "Cornifer", apellido: "Cartógrafo", email: "cornifer@hallownest.dev", profesion: "Cartógrafo", telefono: "3004445566" },
];

const estudiantes = [
    ["20000001", "Hornet", "Princesa", "hornet@hallownest.dev"],
    ["20000002", "Zote", "El Poderoso", "zote@hallownest.dev"],
    ["20000003", "Tiso", "Guerrero", "tiso@hallownest.dev"],
    ["20000004", "Bretta", "Soñadora", "bretta@hallownest.dev"],
    ["20000005", "Myla", "Minera", "myla@hallownest.dev"],
    ["20000006", "Cloth", "Valiente", "cloth@hallownest.dev"],
    ["20000007", "Elderbug", "Anciano", "elderbug@hallownest.dev"],
    ["20000008", "Grub", "Larva", "grub@hallownest.dev"],
].map(([dni, nombre, apellido, email]) => ({ dni, nombre, apellido, email }));

const cursos = [
    { nombre: "Historia de Hallownest", descripcion: "El reino, la infección y el ascenso del Rey Pálido.", profesor: 0 },
    { nombre: "Artes del Aguijón", descripcion: "Técnicas de combate: golpe ciclón, golpe rápido y golpe estelar.", profesor: 1 },
    { nombre: "Archivos del Maestro", descripcion: "Investigación y lectura de las tablillas antiguas.", profesor: 2 },
    { nombre: "Cartografía de Cavernas", descripcion: "Cómo trazar mapas de los Senderos Verdes y la Ciudad de Lágrimas.", profesor: 3 },
    { nombre: "Alquimia del Alma", descripcion: "Fundamentos del alma y los hechizos.", profesor: -1 },
];

async function seed() {
    await AppDataSource.initialize();
    const users = AppDataSource.getRepository(Usuario);

    if (!(await users.findOneBy({ email: ADMIN_EMAIL }))) {
        await users.save(users.create({
            email: ADMIN_EMAIL,
            nombre: "Rey Pálido",
            role: "admin",
            avatar: "knight",
            password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        }));
        console.log(`👑 Admin creado: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    }
    if (!(await users.findOneBy({ email: "demo@hallownest.dev" }))) {
        await users.save(users.create({
            email: "demo@hallownest.dev",
            nombre: "Viajero",
            role: "user",
            avatar: "hornet",
            password: await bcrypt.hash("demo123", 10),
        }));
        console.log("🧭 Usuario de lectura creado: demo@hallownest.dev / demo123");
    }

    const profRepo = AppDataSource.getRepository(Profesor);
    if ((await profRepo.count()) === 0) {
        const savedProfs = await profRepo.save(profesores.map((p) => profRepo.create(p)));
        await AppDataSource.getRepository(Estudiante).save(estudiantes);
        const cursoRepo = AppDataSource.getRepository(Curso);
        await cursoRepo.save(
            cursos.map(({ profesor, ...c }) =>
                cursoRepo.create({ ...c, profesor_id: profesor >= 0 ? savedProfs[profesor].id : null })
            )
        );
        console.log(`📚 ${profesores.length} profesores, ${estudiantes.length} estudiantes y ${cursos.length} cursos creados`);
    } else {
        console.log("ℹ️  Ya hay datos: se omiten profesores, estudiantes y cursos");
    }

    await AppDataSource.destroy();
}

seed().catch((err) => {
    console.error("❌ Error en el seed:", err);
    process.exit(1);
});
