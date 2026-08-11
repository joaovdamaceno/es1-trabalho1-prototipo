import { useContext } from 'react';
import { DataContext } from './DataContextDefinition';

export function useData() {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error('useData deve ser usado dentro de DataProvider.');
  }

  return context;
}
