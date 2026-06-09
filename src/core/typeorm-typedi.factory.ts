import { DataSource, ObjectLiteral, Repository } from 'typeorm';
import { Container, Token } from 'typedi';

export function registerRepository<T extends ObjectLiteral>(
  dataSource: DataSource,
  entity: new () => T,
  token: Token<Repository<T>>,
): void {
  const repository = dataSource.getRepository(entity);
  Container.set(token, repository);
}
