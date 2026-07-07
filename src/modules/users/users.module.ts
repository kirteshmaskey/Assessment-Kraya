import { Module } from '@nestjs/common';
import { AdminSeederService } from './admin-seeder.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [AdminSeederService, UsersService],
})
export class UsersModule {}
