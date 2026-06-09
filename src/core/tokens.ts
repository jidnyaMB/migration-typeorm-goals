import { Token } from 'typedi';
import { DataSource } from 'typeorm';

export const DataSourceToken = new Token<DataSource>('DataSource');
