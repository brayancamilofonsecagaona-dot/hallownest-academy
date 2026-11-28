import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

export type Rol = "admin" | "user";

@Entity("usuarios")
export class Usuario {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    email!: string;

    @Column({ nullable: true })
    nombre?: string;

    /** null para cuentas creadas con Google. */
    @Column({ nullable: true, select: false })
    password?: string;

    @Column({ default: "user" })
    role!: Rol;

    @Column({ nullable: true })
    avatar?: string;

    @Column({ type: "text", nullable: true })
    bio?: string;

    @Column({ nullable: true, unique: true })
    googleUid?: string;

    @CreateDateColumn()
    createdAt!: Date;
}

/** Forma pública del usuario que se envía al frontend (sin contraseña). */
export const toPublicUser = (u: Usuario) => ({
    id: u.id,
    email: u.email,
    nombre: u.nombre || u.email.split("@")[0],
    rol: u.role,
    avatar: u.avatar ?? null,
    bio: u.bio ?? null,
});
