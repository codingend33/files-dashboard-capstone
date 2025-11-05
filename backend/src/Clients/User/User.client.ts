import { Knex } from 'knex';// Import Knex type definitions
import { Injectable, Inject } from '@nestjs/common';// NestJS dependency injection decorators
import { USER_KNEX_CONNECTION } from 'src/Modules/Knex/constants';  // Custom constant: specifies the Knex instance
import { IUser } from 'src/Models/User/User.model'; // TypeScript interface: user data type

@Injectable()
export class UserClient {
  // Inject the Knex instance (via NestJS DI container)
  constructor(@Inject(USER_KNEX_CONNECTION) private readonly knex: Knex) { }

  // Define a method: fetch a user by their Azure AD ID
  public async getUserByAzureId(azureId: string): Promise<IUser | null> {
    return this.knex('zcc_users')// Specify the table to query
      .select({
        id: 'id',
        azureId: 'azureId',
        givenName: 'given_name',
        familyName: 'family_name',
        uniqueName: 'unique_name',
        email: 'unique_name',
        avatar: 'avatar'
      })
      .where('azureId', azureId)
      .first();// Return the first matching record only
  }
}