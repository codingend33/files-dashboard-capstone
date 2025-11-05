import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from 'src/Services/Auth/Auth.service';
import { HttpModule } from '@nestjs/axios';
import { HTTPBearerStrategy } from 'src/Services/Auth/Strategies/HTTPBearer.strategy';
import { UserModule } from '../User/User.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: ['http-bearer'] }),
    UserModule,
    HttpModule,
  ],
  providers: [HTTPBearerStrategy, AuthService],
  exports: [PassportModule, AuthService],
})
export class AuthModule { }
