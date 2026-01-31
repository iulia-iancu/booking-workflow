import { setupWorker } from 'msw/browser';
import { handlers } from './actions';

export const worker = setupWorker(...handlers);