import { IsNull } from "typeorm";
import { AppDataSource } from "../db/conexion";
import { Curso } from "../models/cursoModel";
import { Estudiante } from "../models/estudianteModel";
import { Profesor } from "../models/profesoresModel";
import { asyncHandler } from "../utils/asyncHandler";

export const getDashboardStats = asyncHandler(async (_req, res) => {
    const estudiantes = AppDataSource.getRepository(Estudiante);
    const profesores = AppDataSource.getRepository(Profesor);
    const cursos = AppDataSource.getRepository(Curso);

    const [totalEstudiantes, totalProfesores, totalCursos, cursosSinProfesor, recientes, cargaDocente] =
        await Promise.all([
            estudiantes.count(),
            profesores.count(),
            cursos.count(),
            cursos.countBy({ profesor_id: IsNull() }),
            estudiantes.find({ order: { createdAt: "DESC" }, take: 5 }),
            profesores
                .createQueryBuilder("p")
                .leftJoin("p.cursos", "c")
                .select(["p.id AS id", "p.nombre AS nombre", "p.apellido AS apellido"])
                .addSelect("COUNT(c.id)", "cursos")
                .groupBy("p.id")
                .orderBy("cursos", "DESC")
                .limit(5)
                .getRawMany(),
        ]);

    res.json({
        estudiantes: totalEstudiantes,
        profesores: totalProfesores,
        cursos: totalCursos,
        cursosSinProfesor,
        estudiantesRecientes: recientes,
        cargaDocente: cargaDocente.map((p) => ({ ...p, cursos: Number(p.cursos) })),
    });
});
