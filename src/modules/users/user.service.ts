import { ConflictException, NotFoundException } from '@nestjs/common';
import { Inject, Service } from 'typedi';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UserRepositoryToken } from './user.repository';

@Service()
export class UserService {
  constructor(
    @Inject(UserRepositoryToken) private userRepo: Repository<User>,
  ) {}

  async create(email: string, name: string): Promise<User> {
    const existing = await this.userRepo.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException(`User with email '${email}' already exists`);
    }
    const user = this.userRepo.create({ email, name });
    return this.userRepo.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async findAll(): Promise<User[]> {
    return this.userRepo.find();
  }

  async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with id '${id}' not found`);
    }
    return user;
  }
}
