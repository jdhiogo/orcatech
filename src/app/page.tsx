
"use client";

import { useBudget } from "@/context/budget-context";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Users, 
  Package, 
  Briefcase, 
  TrendingUp,
  AlertCircle,
  Loader2,
  Smartphone
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function DashboardPage() {
  const { professionals, materials, projects, loading } = useBudget();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-muted-foreground">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="animate-pulse">Sincronizando com a nuvem...</p>
      </div>
    );
  }

  const stats = [
    {
      title: "Projetos Ativos",
      value: projects.filter(p => p.status !== 'completed').length,
      icon: Briefcase,
      color: "text-blue-600",
      description: "Planejamento e execução"
    },
    {
      title: "Profissionais",
      value: professionals.length,
      icon: Users,
      color: "text-purple-600",
      description: "Cadastrados no sistema"
    },
    {
      title: "Itens em Estoque",
      value: materials.length,
      icon: Package,
      color: "text-green-600",
      description: "Materiais catalogados"
    },
    {
      title: "Alerta de Estoque",
      value: materials.filter(m => m.stock < 10).length,
      icon: AlertCircle,
      color: "text-red-600",
      description: "Itens com baixa quantidade"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Dashboard OrçaTech</h1>
          <p className="text-muted-foreground mt-2">Visão geral da sua operação de construção civil.</p>
        </div>

        <Alert className="md:w-fit bg-blue-50 border-blue-200">
          <Smartphone className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-800 text-xs">Dica de App</AlertTitle>
          <AlertDescription className="text-blue-700 text-[10px]">
            Para instalar no Android, toque no menu do Chrome e selecione <b>"Instalar aplicativo"</b>.
          </AlertDescription>
        </Alert>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Últimos Projetos</CardTitle>
            <CardDescription>Acompanhe o status das obras recentes.</CardDescription>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Briefcase className="h-12 w-12 mb-4 opacity-10" />
                <p>Nenhum projeto cadastrado ainda.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.slice(0, 5).map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-accent/5 transition-colors">
                    <div className="space-y-1">
                      <p className="font-semibold text-sm">{project.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{project.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold ${
                      project.status === 'completed' ? 'bg-green-100 text-green-700' : 
                      project.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Estoque Crítico</CardTitle>
            <CardDescription>Materiais que precisam de reposição.</CardDescription>
          </CardHeader>
          <CardContent>
            {materials.filter(m => m.stock < 10).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mb-4 opacity-10 text-green-500" />
                <p>Todo o estoque está em níveis normais.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {materials.filter(m => m.stock < 10).map((material) => (
                  <div key={material.id} className="flex items-center justify-between p-4 border rounded-xl bg-red-50/20 border-red-100">
                    <div>
                      <p className="font-semibold text-sm">{material.name}</p>
                      <p className="text-xs text-muted-foreground">Unidade: {material.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600">{material.stock}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Restantes</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
