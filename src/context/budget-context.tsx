"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  // Local storage persistence
  useEffect(() => {
    const savedProfs = localStorage.getItem('orca_profs');
    const savedMats = localStorage.getItem('orca_mats');
    const savedProjs = localStorage.getItem('orca_projs');

    if (savedProfs) setProfessionals(JSON.parse(savedProfs));
    if (savedMats) setMaterials(JSON.parse(savedMats));
    if (savedProjs) setProjects(JSON.parse(savedProjs));

    // Seed data if empty
    if (!savedProfs) {
      const seedProfs: Professional[] = [
        { id: '1', name: 'João Silva', role: 'Pedreiro', hourlyRate: 35, contact: '11 9999-8888' },
        { id: '2', name: 'Maria Souza', role: 'Eletricista', hourlyRate: 50, contact: '11 9888-7777' },
      ];
      setProfessionals(seedProfs);
    }
    if (!savedMats) {
      const seedMats: Material[] = [
        { id: '1', name: 'Cimento CP-II 50kg', unitCost: 42.50, unit: 'saco', stock: 100 },
        { id: '2', name: 'Areia Lavada Fina', unitCost: 120.00, unit: 'm³', stock: 15 },
      ];
      setMaterials(seedMats);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('orca_profs', JSON.stringify(professionals));
    localStorage.setItem('orca_mats', JSON.stringify(materials));
    localStorage.setItem('orca_projs', JSON.stringify(projects));
  }, [professionals, materials, projects]);

  const addProfessional = (prof: Omit<Professional, 'id'>) => {
    setProfessionals([...professionals, { ...prof, id: Date.now().toString() }]);
  };

  const updateProfessional = (id: string, prof: Partial<Professional>) => {
    setProfessionals(professionals.map(p => p.id === id ? { ...p, ...prof } : p));
  };

  const deleteProfessional = (id: string) => {
    setProfessionals(professionals.filter(p => p.id !== id));
  };

  const addMaterial = (mat: Omit<Material, 'id'>) => {
    setMaterials([...materials, { ...mat, id: Date.now().toString() }]);
  };

  const updateMaterial = (id: string, mat: Partial<Material>) => {
    setMaterials(materials.map(m => m.id === id ? { ...m, ...mat } : m));
  };

  const deleteMaterial = (id: string) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  const addProject = (proj: Omit<Project, 'id'>) => {
    setProjects([...projects, { ...proj, id: Date.now().toString() }]);
  };

  const updateProject = (id: string, proj: Partial<Project>) => {
    setProjects(projects.map(p => p.id === id ? { ...p, ...proj } : p));
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  return (
    <BudgetContext.Provider value={{
      professionals, materials, projects,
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