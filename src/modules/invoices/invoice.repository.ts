import { Token } from 'typedi';
import { Repository } from 'typeorm';
import { Invoice } from './invoice.entity';

export const InvoiceRepositoryToken = new Token<Repository<Invoice>>('InvoiceRepository');
