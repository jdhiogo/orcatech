"use client";

import { useBudget } from "@/context/budget-context";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Plus, Briefcase, ChevronRight, LayoutGrid, List as ListIcon, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export default function ProjectsPage() {
  const { projects, addProject, deleteProject, materials, professionals } = useBudget();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "", status: "planning" as any });

  const calculateTotal = (project: any) => {
    const matTotal = project.materials.reduce((acc: number, pm: any) => {
      const mat = materials.find(m => m.id === pm.materialId);
      return acc + (mat?.unitCost || 0) * pm.quantity;
    }, 0);
    const laborTotal = project.labor.reduce((acc: number, pl: any) => {
      const prof = professionals.find(p => p.id === pl.professionalId);
      return acc + (prof?.hourlyRate || 0) * pl.hours;
    }, 0);
    return matTotal + laborTotal;
  };

  const handleAdd = () => {
    if (!newProject.name) return;
    addProject({ ...newProject, materials: [], labor: [] });
    setNewProject({ name: "", description: "", status: "planning" });
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Meus Projetos</h1>
          <p className="text-muted-foreground">Crie e gerencie seus orçamentos de obras.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" />
              Novo Projeto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Projeto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="pname">Nome do Projeto</Label>
                <Input id="pname" placeholder="Ex: Reforma Cozinha, Casa de Praia" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pdesc">Descrição</Label>
                <Textarea id="pdesc" placeholder="Detalhes do projeto..." value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pstatus">Status Inicial</Label>
                <Select onValueChange={(v) => setNewProject({...newProject, status: v as any})} defaultValue="planning">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">Planejamento</SelectItem>
                    <SelectItem value="in-progress">Em Andamento</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancelar</Button>
              <Button onClick={handleAdd}>Criar Projeto</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
            <Briefcase className="h-16 w-16 mb-4 opacity-10" />
            <p className="text-xl font-medium">Nenhum projeto ainda</p>
            <p className="mt-2">Clique em "Novo Projeto" para começar seu primeiro orçamento.</p>
          </div>
        ) : (
          projects.map((project) => (
            <Card key={project.id} className="group overflow-hidden border-t-4 border-t-primary hover:shadow-lg transition-all">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                    project.status === 'completed' ? 'bg-green-100 text-green-700' : 
                    project.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {project.status === 'planning' ? 'Planejamento' : project.status === 'in-progress' ? 'Em Obra' : 'Finalizado'}
                  </span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteProject(project.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="mt-2 text-xl font-headline">{project.name}</CardTitle>
                <CardDescription className="line-clamp-2 min-h-[40px]">{project.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Materiais:</span>
                  <span className="font-medium">{project.materials.length} itens</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mão de Obra:</span>
                  <span className="font-medium">{project.labor.length} prof.</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Valor Estimado</span>
                  <span className="text-lg font-bold text-primary">R$ {calculateTotal(project).toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 p-0">
                <Button asChild variant="ghost" className="w-full h-12 rounded-none hover:bg-primary hover:text-primary-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                  <Link href={`/projects/${project.id}`}>
                    Ver Detalhes do Orçamento
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}