import { Token } from 'typedi';
import { Repository } from 'typeorm';
import { User } from './user.entity';

export const UserRepositoryToken = new Token<Repository<User>>('UserRepository');
