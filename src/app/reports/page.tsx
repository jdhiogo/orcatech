"use client";

import { useBudget } from "@/context/budget-context";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { FileText, Download, TrendingUp, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
  const { projects, materials, professionals } = useBudget();

  const calculateTotal = (project: any) => {
    const matTotal = project.materials.reduce((acc: number, pm: any) => {
      const mat = materials.find(m => m.id === pm.materialId);
      return acc + (mat?.unitCost || 0) * pm.quantity;
    }, 0);
    const laborTotal = project.labor.reduce((acc: number, pl: any) => {
      const prof = professionals.find(p => p.id === pl.professionalId);
      return acc + (prof?.hourlyRate || 0) * pl.hours;
    }, 0);
    return { matTotal, laborTotal, total: matTotal + laborTotal };
  };

  const grandTotal = projects.reduce((acc, p) => acc + calculateTotal(p).total, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Relatórios e Análises</h1>
          <p className="text-muted-foreground">Visão consolidada de todos os orçamentos e custos.</p>
        </div>
        <Button onClick={() => window.print()} className="bg-primary hover:bg-primary/90">
          <Download className="mr-2 h-4 w-4" />
          Exportar Relatório Geral
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-white border-b-4 border-b-accent">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Investimento Total Previsto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">R$ {grandTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-2">Soma de todos os projetos ativos e concluídos.</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-b-4 border-b-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Média por Projeto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">R$ {projects.length ? (grandTotal / projects.length).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}</div>
            <p className="text-xs text-muted-foreground mt-2">Valor médio investido por cotação.</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-b-4 border-b-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Maior Orçamento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">R$ {projects.length ? Math.max(...projects.map(p => calculateTotal(p).total)).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}</div>
            <p className="text-xs text-muted-foreground mt-2">Pico de investimento identificado.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="text-primary h-5 w-5" />
            Consolidado de Projetos
          </CardTitle>
          <CardDescription>Resumo financeiro detalhado por obra.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Projeto</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Materiais</TableHead>
                <TableHead>Mão de Obra</TableHead>
                <TableHead>Total Estimado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Nenhum dado disponível.</TableCell>
                </TableRow>
              ) : (
                projects.map((project) => {
                  const values = calculateTotal(project);
                  return (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          project.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {project.status}
                        </span>
                      </TableCell>
                      <TableCell>R$ {values.matTotal.toFixed(2)}</TableCell>
                      <TableCell>R$ {values.laborTotal.toFixed(2)}</TableCell>
                      <TableCell className="font-bold">R$ {values.total.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}