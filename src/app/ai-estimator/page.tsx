"use client";

import { useState } from "react";
import { aiBudgetEstimator, AIBudgetEstimatorOutput } from "@/ai/flows/ai-budget-estimator-flow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Sparkles, Loader2, DollarSign, Hammer, Package, ListChecks } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AIEstimatorPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIBudgetEstimatorOutput | null>(null);
  const { toast } = useToast();

  const [form, setForm] = useState({
    buildingType: "residential",
    sizeSqMeters: 100,
    desiredQuality: "medium" as 'low' | 'medium' | 'high' | 'premium',
    additionalDetails: ""
  });

  const handleEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const output = await aiBudgetEstimator(form);
      setResult(output);
      toast({ title: "Estimativa Concluída", description: "A IA gerou uma análise baseada nos seus dados." });
    } catch (error) {
      console.error(error);
      toast({ title: "Erro na Estimativa", description: "Não foi possível gerar a análise no momento.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary font-headline flex items-center gap-3">
          <Sparkles className="text-accent" />
          Estimador IA OrçaTech
        </h1>
        <p className="text-muted-foreground mt-2">Use nossa inteligência artificial para obter uma estimativa rápida do seu projeto.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Configuração do Projeto</CardTitle>
            <CardDescription>Insira as informações básicas para a IA processar.</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="ai-form" onSubmit={handleEstimate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Construção</Label>
                <Select defaultValue={form.buildingType} onValueChange={(v) => setForm({...form, buildingType: v})}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residencial</SelectItem>
                    <SelectItem value="commercial">Comercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="renovation">Reforma de Apartamento</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="size">Tamanho Estimado (m²)</Label>
                <Input id="size" type="number" value={form.sizeSqMeters} onChange={e => setForm({...form, sizeSqMeters: Number(e.target.value)})} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quality">Nível de Acabamento</Label>
                <Select defaultValue={form.desiredQuality} onValueChange={(v) => setForm({...form, desiredQuality: v as any})}>
                  <SelectTrigger id="quality">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Econômico</SelectItem>
                    <SelectItem value="medium">Padrão</SelectItem>
                    <SelectItem value="high">Alto Padrão</SelectItem>
                    <SelectItem value="premium">Luxo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="details">Detalhes Adicionais (Opcional)</Label>
                <Textarea id="details" placeholder="Ex: Terreno em declive, telhado colonial..." value={form.additionalDetails} onChange={e => setForm({...form, additionalDetails: e.target.value})} />
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button form="ai-form" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Gerar Estimativa IA
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          {!result && !loading && (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground border-2 border-dashed rounded-xl h-full">
              <Sparkles className="h-12 w-12 mb-4 opacity-10" />
              <p>Os resultados da análise aparecerão aqui.</p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground border-2 border-dashed rounded-xl h-full animate-pulse">
              <Loader2 className="h-12 w-12 mb-4 animate-spin text-accent" />
              <p className="font-medium">Processando dados com IA...</p>
              <p className="text-sm">Isso pode levar alguns segundos.</p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-l-4 border-l-blue-500 shadow-sm">
                  <CardContent className="pt-6">
                    <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-1">Materiais</p>
                    <p className="text-2xl font-bold text-primary">R$ {result.estimatedMaterialCost.toLocaleString('pt-BR')}</p>
                  </CardContent>
                </Card>
                <Card className="border-l-4 border-l-purple-500 shadow-sm">
                  <CardContent className="pt-6">
                    <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-1">Mão de Obra</p>
                    <p className="text-2xl font-bold text-primary">R$ {result.estimatedLaborCost.toLocaleString('pt-BR')}</p>
                  </CardContent>
                </Card>
                <Card className="border-l-4 border-l-green-500 shadow-lg bg-green-50/20">
                  <CardContent className="pt-6">
                    <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-1">Total Previsto</p>
                    <p className="text-2xl font-bold text-green-700">R$ {result.totalEstimatedCost.toLocaleString('pt-BR')}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ListChecks className="text-primary h-5 w-5" />
                    Materiais Sugeridos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestedMaterials.map((mat, i) => (
                      <span key={i} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium border border-accent/20">
                        {mat}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hammer className="text-primary h-5 w-5" />
                    Análise e Justificativa
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {result.costBreakdown}
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 text-[10px] text-muted-foreground">
                  *Esta é uma estimativa preliminar baseada em inteligência artificial e não substitui uma cotação técnica detalhada.
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}