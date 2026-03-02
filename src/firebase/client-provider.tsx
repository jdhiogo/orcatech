
'use client';

import React, { useMemo } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './init';

export const FirebaseClientProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const services = useMemo(() => initializeFirebase(), []);

  // No servidor, durante o SSR inicial, retornamos apenas o FirebaseProvider 
  // com valores nulos para evitar erros de hidratação, ou renderizamos o esqueleto.
  // No cliente, o useMemo garantirá que temos as instâncias reais.
  
  return (
    <FirebaseProvider 
      firebaseApp={services.firebaseApp} 
      firestore={services.firestore} 
      auth={services.auth}
    >
      {children}
    </FirebaseProvider>
  );
};
