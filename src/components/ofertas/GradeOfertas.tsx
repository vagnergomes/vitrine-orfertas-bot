import type { ReactNode } from 'react';

/** Grade responsiva dos cards: 2 colunas no celular, 3 no tablet, 4 no desktop. */
export function GradeOfertas({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{children}</div>
  );
}
