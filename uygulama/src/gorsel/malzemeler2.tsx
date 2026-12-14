// 1.000 tariflik sürümle eklenen malzemelerin (M120–M312) çizim haritası.
import type { ReactElement } from 'react';
import { CIZIMLER_A } from './malzemeler2a';
import { CIZIMLER_B } from './malzemeler2b';
import { CIZIMLER_C } from './malzemeler2c';

export const MALZEME_CIZIMLERI2: Record<string, (p: { b: number }) => ReactElement> = { ...CIZIMLER_A, ...CIZIMLER_B, ...CIZIMLER_C };
