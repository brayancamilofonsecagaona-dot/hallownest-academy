import { BaseEntity, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Curso } from "./cursoModel";

@Entity("profesores")
export class Profesor extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, length: 8 })
    dni: string;

    @Column({ length: 50 })
    nombre: string;

    @Column({ length: 50 })
    apellido: string;

    @Column({ unique: true })
    email: string;

    @Column({ length: 100 })
    profesion: string;

    @Column({ length: 15 })
    telefono: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Curso, (curso) => curso.profesor)
    cursos: Curso[];
}
