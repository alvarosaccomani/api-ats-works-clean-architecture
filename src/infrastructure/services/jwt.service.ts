import { UserEntity } from "../../domain/user/user.entity";
import { getJwtSecret } from "../config/security.config";
import { AuthService } from "./auth-service.service";

export function createToken(user: UserEntity): string {
    const authService = new AuthService(getJwtSecret());
    return authService.generateLoginToken(user);
}