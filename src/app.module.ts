import { Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import configuration from './config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { IndentsModule } from './modules/indents/indents.module';
import { ItemsModule } from './modules/items/items.module';
import { MiModule } from './modules/mi/mi.module';
import { RfqModule } from './modules/rfq/rfq.module';
import { RolesModule } from './modules/roles/roles.module';
import { UsersModule } from './modules/users/users.module';
import { VendorsModule } from './modules/vendors/vendors.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
        autoLogging: true,
      },
      forRoutes: [{ path: '*path', method: RequestMethod.ALL }],
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    RolesModule,
    ItemsModule,
    IndentsModule,
    MiModule,
    VendorsModule,
    RfqModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
