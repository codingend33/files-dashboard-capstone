import { Request } from 'express';
import { IUserWithMetadata } from 'src/Models/User/User.model';

export interface IAuthenticatedRequest extends Request {
  user: IUserWithMetadata;
}
