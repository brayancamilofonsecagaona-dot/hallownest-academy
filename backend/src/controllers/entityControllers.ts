import { Estudiante } from "../models/estudianteModel";
import { Profesor } from "../models/profesoresModel";
import { Curso } from "../models/cursoModel";
import { crudControllers } from "./crudFactory";

export const estudiantesController = crudControllers(Estudiante, {
    label: "Estudiante",
    searchable: ["nombre", "apellido", "email", "dni"],
});

export const profesoresController = crudControllers(Profesor, {
    label: "Profesor",
    searchable: ["nombre", "apellido", "email", "profesion"],
});

export const cursosController = crudControllers(Curso, {
    label: "Curso",
    relations: { profesor: true },
    searchable: ["nombre", "descripcion"],
});
