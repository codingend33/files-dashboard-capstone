import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { IUserWithMetadata } from 'src/Models/User/User.model';
import { normalizeString } from 'src/Utils/string.util';

@Injectable()
export class UserService {
  constructor(
    private readonly httpService: HttpService,
  ) {}

  public async getCurrentUser(token: string): Promise<IUserWithMetadata | null> {
    const baseurl = `${normalizeString(process.env.AUTH_BASE_API)}/users/me`;
    const resp = await this.httpService.axiosRef.get<IUserWithMetadata>(baseurl, {
      headers: {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        Authorization: `Bearer ${token}`,
      },
    });

    return resp.data || null;
  }
}
