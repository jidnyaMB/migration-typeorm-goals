import { Module } from '@nestjs/common';
import { TypediModule } from '../../core/typedi.module';
import { UserService } from './user.service';
import { UserController } from './user.controller';

@Module({
  imports: [TypediModule.forFeature([UserService])],
  controllers: [UserController],
})
export class UsersModule {}
