import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export interface TokenPayload {
    userId: string;
    email: string;
}

export const jwtService = {
    generateAccessToken(payload: TokenPayload): string {
        return jwt.sign(payload, config.jwt.accessSecret, {
            expiresIn: config.jwt.accessExpiry,
        } as any);
    },

    generateRefreshToken(payload: TokenPayload): string {
        return jwt.sign(payload, config.jwt.refreshSecret, {
            expiresIn: config.jwt.refreshExpiry,
        } as any);
    },

    verifyAccessToken(token: string): TokenPayload {
        return jwt.verify(token, config.jwt.accessSecret) as TokenPayload;
    },

    verifyRefreshToken(token: string): TokenPayload {
        return jwt.verify(token, config.jwt.refreshSecret) as TokenPayload;
    },

    generateTokenPair(payload: TokenPayload) {
        return {
            accessToken: this.generateAccessToken(payload),
            refreshToken: this.generateRefreshToken(payload),
        };
    },
};
