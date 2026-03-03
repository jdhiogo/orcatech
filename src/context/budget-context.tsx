
"use client";

import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { useFirestore, useUser } from '@/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { useCollection } from '@/firebase';

export type Professional = {
  id: string;
  name: string;
  role: string;
  hourlyRate: number;
  contact: string;
};

export type Material = {
  id: string;
  name: string;
  unitCost: number;
  unit: string;
  stock: number;
};

export type ProjectMaterial = {
  materialId: string;
  quantity: number;
};

export type ProjectLabor = {
  professionalId: string;
  hours: number;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'in-progress' | 'completed';
  materials: ProjectMaterial[];
  labor: ProjectLabor[];
};

type BudgetContextType = {
  professionals: Professional[];
  materials: Material[];
  projects: Project[];
  loading: boolean;
  addProfessional: (prof: Omit<Professional, 'id'>) => void;
  updateProfessional: (id: string, prof: Partial<Professional>) => void;
  deleteProfessional: (id: string) => void;
  addMaterial: (mat: Omit<Material, 'id'>) => void;
  updateMaterial: (id: string, mat: Partial<Material>) => void;
  deleteMaterial: (id: string) => void;
  addProject: (proj: Omit<Project, 'id'>) => void;
  updateProject: (id: string, proj: Partial<Project>) => void;
  deleteProject: (id: string) => void;
};

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const db = useFirestore();
  const { user } = useUser();

  const profsQuery = useMemo(() => user ? query(collection(db, 'users', user.uid, 'professionals'), orderBy('name')) : null, [db, user]);
  const matsQuery = useMemo(() => user ? query(collection(db, 'users', user.uid, 'materials'), orderBy('name')) : null, [db, user]);
  const projsQuery = useMemo(() => user ? query(collection(db, 'users', user.uid, 'projects'), orderBy('name')) : null, [db, user]);

  const { data: professionals, loading: loadingProfs } = useCollection<Professional>(profsQuery as any);
  const { data: materials, loading: loadingMats } = useCollection<Material>(matsQuery as any);
  const { data: projects, loading: loadingProjs } = useCollection<Project>(projsQuery as any);

  const addProfessional = (prof: Omit<Professional, 'id'>) => {
    if (!user) return;
    addDoc(collection(db, 'users', user.uid, 'professionals'), prof);
  };

  const updateProfessional = (id: string, prof: Partial<Professional>) => {
    if (!user) return;
    updateDoc(doc(db, 'users', user.uid, 'professionals', id), prof);
  };

  const deleteProfessional = (id: string) => {
    if (!user) return;
    deleteDoc(doc(db, 'users', user.uid, 'professionals', id));
  };

  const addMaterial = (mat: Omit<Material, 'id'>) => {
    if (!user) return;
    addDoc(collection(db, 'users', user.uid, 'materials'), mat);
  };

  const updateMaterial = (id: string, mat: Partial<Material>) => {
    if (!user) return;
    updateDoc(doc(db, 'users', user.uid, 'materials', id), mat);
  };

  const deleteMaterial = (id: string) => {
    if (!user) return;
    deleteDoc(doc(db, 'users', user.uid, 'materials', id));
  };

  const addProject = (proj: Omit<Project, 'id'>) => {
    if (!user) return;
    addDoc(collection(db, 'users', user.uid, 'projects'), proj);
  };

  const updateProject = (id: string, proj: Partial<Project>) => {
    if (!user) return;
    updateDoc(doc(db, 'users', user.uid, 'projects', id), proj);
  };

  const deleteProject = (id: string) => {
    if (!user) return;
    deleteDoc(doc(db, 'users', user.uid, 'projects', id));
  };

  return (
    <BudgetContext.Provider value={{
      professionals, materials, projects,
      loading: loadingProfs || loadingMats || loadingProjs,
      addProfessional, updateProfessional, deleteProfessional,
      addMaterial, updateMaterial, deleteMaterial,
      addProject, updateProject, deleteProject
    }}>
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (context === undefined) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
}
