import { useContext } from 'react';

import { LenisContext } from './SmoothScrollProvider';

export function useLenis() {
  return useContext(LenisContext);
}
