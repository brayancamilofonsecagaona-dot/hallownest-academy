import jwt from "jsonwebtoken";
import { env } from "./env";

export interface JwtPayload {
    id: number;
    role: string;
}

export const signToken = (payload: JwtPayload): string =>
    jwt.sign(payload, env.jwt.secret, {
        expiresIn: env.jwt.expiresIn as jwt.SignOptions["expiresIn"],
    });

export const verifyToken = (token: string): JwtPayload =>
    jwt.verify(token, env.jwt.secret) as JwtPayload;
