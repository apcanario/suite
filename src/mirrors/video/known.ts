import type { Known } from '../../known.ts';
import { EARS, LENGTHS, ORDERS, SOURCES, WAYS, WHO } from './types.ts';

export default {
  ways: { of: WAYS, on: 'way' }, orders: { of: ORDERS, on: 'order' }, sounds: { of: SOURCES, on: 'source' }, lengths: { of: LENGTHS, on: 'seconds' }, 'who reacts': { of: WHO, on: 'who' }, ears: { of: EARS, on: 'title-ear' },
} satisfies Known;
