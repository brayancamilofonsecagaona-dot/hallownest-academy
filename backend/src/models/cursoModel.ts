import {
    BaseEntity,
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { Profesor } from "./profesoresModel";
import { Estudiante } from "./estudianteModel";

@Entity("cursos")
export class Curso extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 80 })
    nombre: string;

    @Column("text")
    descripcion: string;

    /** Columna explícita para poder asignar el profesor enviando solo su id. */
    @Column({ type: "int", nullable: true })
    profesor_id: number | null;

    @ManyToOne(() => Profesor, (profesor) => profesor.cursos, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "profesor_id" })
    profesor: Profesor | null;

    @ManyToMany(() => Estudiante)
    @JoinTable({
        name: "cursos_estudiantes",
        joinColumn: { name: "curso_id" },
        inverseJoinColumn: { name: "estudiante_id" },
    })
    estudiantes: Estudiante[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
