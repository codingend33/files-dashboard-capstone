import { Injectable } from '@nestjs/common';
import { IUserWithMetadata } from 'src/Models/User/User.model';
import { UserService } from '../User/User.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
  ) { }

  async findUser(token: string): Promise<IUserWithMetadata | null> {
    const user = await this.userService.getCurrentUser(token);

    return user;
  }

}
