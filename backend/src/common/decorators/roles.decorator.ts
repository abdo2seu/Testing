import { SetMetadata } from '@nestjs/common';

export enum UserRole {
  ADMIN = 'ADMIN',
  PLANNER = 'PLANNER',
  PROCUREMENT = 'PROCUREMENT',
  MANAGER = 'MANAGER',
  EXECUTIVE = 'EXECUTIVE',
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
