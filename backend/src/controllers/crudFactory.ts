import { Request, Response } from "express";
import { EntityTarget, FindOptionsRelations, ObjectLiteral } from "typeorm";
import { AppDataSource } from "../db/conexion";
import { AppError } from "../middlewares/errorHandler";
import { asyncHandler, parseId } from "../utils/asyncHandler";

interface CrudOptions<T> {
    /** Nombre en singular para los mensajes ("Estudiante", "Profesor"...). */
    label: string;
    relations?: FindOptionsRelations<T>;
    /** Columnas por las que se puede buscar con ?q= */
    searchable?: (keyof T & string)[];
}

/**
 * Genera los 5 controladores CRUD para una entidad, con:
 * - 404 cuando no existe el registro
 * - búsqueda opcional (?q=) y paginación opcional (?page=&limit=)
 * - errores enviados al middleware central
 */
export function crudControllers<T extends ObjectLiteral & { id: number }>(
    entity: EntityTarget<T>,
    { label, relations, searchable = [] }: CrudOptions<T>
) {
    const repo = () => AppDataSource.getRepository(entity);

    const findOr404 = async (id: number) => {
        const item = await repo().findOne({ where: { id } as never, relations });
        if (!item) throw new AppError(`${label} no encontrado`, 404);
        return item;
    };

    return {
        list: asyncHandler(async (req: Request, res: Response) => {
            const q = String(req.query.q ?? "").trim();
            const qb = repo().createQueryBuilder("e").orderBy("e.id", "DESC");

            if (relations) {
                Object.keys(relations).forEach((rel) => qb.leftJoinAndSelect(`e.${rel}`, rel));
            }
            if (q && searchable.length) {
                qb.andWhere(
                    `(${searchable.map((c) => `e.${c} LIKE :q`).join(" OR ")})`,
                    { q: `%${q}%` }
                );
            }

            // Sin ?page se devuelve la lista completa (la usa el frontend para filtrar en cliente)
            if (!req.query.page) {
                return res.json(await qb.getMany());
            }

            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
            const [data, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
            res.json({ data, total, page, limit, pages: Math.ceil(total / limit) });
        }),

        get: asyncHandler(async (req, res) => {
            res.json(await findOr404(parseId(req.params.id)));
        }),

        create: asyncHandler(async (req, res) => {
            const saved = await repo().save(repo().create(req.body as T));
            res.status(201).json(await findOr404(saved.id));
        }),

        update: asyncHandler(async (req, res) => {
            const id = parseId(req.params.id);
            await findOr404(id);
            await repo().update(id, req.body);
            res.json(await findOr404(id));
        }),

        remove: asyncHandler(async (req, res) => {
            const id = parseId(req.params.id);
            await findOr404(id);
            await repo().delete(id);
            res.json({ success: true, message: `${label} eliminado` });
        }),
    };
}
