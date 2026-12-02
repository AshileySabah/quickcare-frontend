import { UserRole } from '../models';

export type AccessDeniedState = {
  deniedUrl: string;
  roles: UserRole[];
};
