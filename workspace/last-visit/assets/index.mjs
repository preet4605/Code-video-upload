import { boy } from './boy.mjs';
import { lily } from './lily.mjs';
import { mom } from './mom.mjs';
import { dad } from './dad.mjs';
import { visitor } from './visitor.mjs';
import { extra } from './extras.mjs';
export const CHARS = {
  boy, lily, mom, dad, visitor,
  x_m1: extra('m', { id: 'x_m1', coat: '#5E7D5A', pants: '#3a3a4a' }), x_f1: extra('f', { id: 'x_f1', coat: '#C4783A', pants: '#4a3c50', hair: '#2a1a18' }),
  x_f2: extra('f', { id: 'x_f2', coat: '#4C7AA8', pants: '#3a3448', hair: '#3a2a22', skin: '#E0AE88' }), x_m2: extra('m', { id: 'x_m2', coat: '#A9583C', pants: '#2f3440', skin: '#C8906A' }),
  x_c1: extra('toddler', { id: 'x_c1', coat: '#E8B83C', pants: '#4a5a8a', skin: '#EDBB96', hair: '#3a2418' }), x_c2: extra('child', { id: 'x_c2', coat: '#6AA0C8', pants: '#5a4a6a', hair: '#2a1a14' }),
  x_e1: extra('elder', { id: 'x_e1', coat: '#8A7058', pants: '#4a4440', skin: '#C9946E' }),
};
