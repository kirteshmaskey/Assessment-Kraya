import { Module } from '@nestjs/common';
import { AdminSeederService } from './admin-seeder.service';

@Module({
  providers: [AdminSeederService],
})
export class UsersModule {}
