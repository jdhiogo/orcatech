
"use client";

import { useBudget } from "@/context/budget-context";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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
import { 
  Plus, 
  Trash2, 
  Package, 
  Users, 
  Download, 
  ArrowLeft,
  DollarSign,
  Briefcase,
  Loader2
} from "lucide-react";
import { useState, useRef } from "react";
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { projects, updateProject, materials, professionals } = useBudget();
  const project = projects.find(p => p.id === id);
  const reportRef = useRef<HTMLDivElement>(null);

  const [isMatOpen, setIsMatOpen] = useState(false);
  const [isLaborOpen, setIsLaborOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [newMatItem, setNewMatItem] = useState({ materialId: "", quantity: 1 });
  const [newLaborItem, setNewLaborItem] = useState({ professionalId: "", hours: 8 });

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <ArrowLeft className="h-10 w-10 mb-4 opacity-20" />
        <p>Projeto não encontrado.</p>
        <Button onClick={() => router.push('/projects')} className="mt-4">Voltar para Projetos</Button>
      </div>
    );
  }

  const matTotal = project.materials.reduce((acc, pm) => {
    const mat = materials.find(m => m.id === pm.materialId);
    return acc + (mat?.unitCost || 0) * pm.quantity;
  }, 0);

  const laborTotal = project.labor.reduce((acc, pl) => {
    const prof = professionals.find(p => p.id === pl.professionalId);
    return acc + (prof?.hourlyRate || 0) * pl.hours;
  }, 0);

  const total = matTotal + laborTotal;

  const handleAddMaterial = () => {
    if (!newMatItem.materialId) return;
    const existing = project.materials.find(m => m.materialId === newMatItem.materialId);
    let updatedMaterials;
    if (existing) {
      updatedMaterials = project.materials.map(m => m.materialId === newMatItem.materialId ? { ...m, quantity: m.quantity + newMatItem.quantity } : m);
    } else {
      updatedMaterials = [...project.materials, newMatItem];
    }
    updateProject(project.id, { materials: updatedMaterials });
    setIsMatOpen(false);
  };

  const handleAddLabor = () => {
    if (!newLaborItem.professionalId) return;
    const existing = project.labor.find(l => l.professionalId === newLaborItem.professionalId);
    let updatedLabor;
    if (existing) {
      updatedLabor = project.labor.map(l => l.professionalId === newLaborItem.professionalId ? { ...l, hours: l.hours + newLaborItem.hours } : l);
    } else {
      updatedLabor = [...project.labor, newLaborItem];
    }
    updateProject(project.id, { labor: updatedLabor });
    setIsLaborOpen(false);
  };

  const removeMaterial = (mid: string) => {
    updateProject(project.id, { materials: project.materials.filter(m => m.materialId !== mid) });
  };

  const removeLabor = (pid: string) => {
    updateProject(project.id, { labor: project.labor.filter(l => l.professionalId !== pid) });
  };

  const exportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        ignoreElements: (element) => {
          return element.classList.contains('print:hidden');
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`orcamento-${project.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
      
      toast({
        title: "Sucesso!",
        description: "PDF gerado e baixado com sucesso.",
      });
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast({
        title: "Erro ao gerar PDF",
        description: "Houve um problema ao processar o arquivo. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportCSV = () => {
    let csv = "Item,Categoria,Quantidade/Horas,Custo Unitário,Subtotal\n";
    project.materials.forEach(pm => {
      const mat = materials.find(m => m.id === pm.materialId);
      csv += `${mat?.name},Material,${pm.quantity},${mat?.unitCost},${(mat?.unitCost || 0) * pm.quantity}\n`;
    });
    project.labor.forEach(pl => {
      const prof = professionals.find(p => p.id === pl.professionalId);
      csv += `${prof?.name},Mão de Obra,${pl.hours},${prof?.hourlyRate},${(prof?.hourlyRate || 0) * pl.hours}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `orcamento-${project.name}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 print:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/projects')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">{project.name}</h1>
            <p className="text-muted-foreground">{project.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportPDF} disabled={isExporting}>
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Exportar PDF
          </Button>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-8 bg-background p-4 rounded-xl">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-primary text-primary-foreground shadow-lg">
            <CardHeader className="pb-2">
              <CardDescription className="text-primary-foreground/70 uppercase text-xs font-bold tracking-widest">Valor Total do Orçamento</CardDescription>
              <CardTitle className="text-4xl font-bold">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 opacity-50" />
              <p className="text-sm opacity-90">Calculado com base nos insumos e mão de obra abaixo.</p>
            </CardContent>
          </Card>

          <Card className="bg-accent text-accent-foreground shadow-md">
            <CardHeader className="pb-2">
              <CardDescription className="text-accent-foreground/70 uppercase text-xs font-bold tracking-widest">Total em Materiais</CardDescription>
              <CardTitle className="text-2xl font-bold">R$ {matTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-2">
              <Package className="h-5 w-5 opacity-50" />
              <p className="text-sm opacity-90">{project.materials.length} itens no carrinho.</p>
            </CardContent>
          </Card>

          <Card className="bg-secondary text-secondary-foreground border-2 border-primary/20">
            <CardHeader className="pb-2">
              <CardDescription className="text-muted-foreground uppercase text-xs font-bold tracking-widest">Total Mão de Obra</CardDescription>
              <CardTitle className="text-2xl font-bold">R$ {laborTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-2 text-muted-foreground">
              <Users className="h-5 w-5 opacity-50" />
              <p className="text-sm">{project.labor.length} profissionais alocados.</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold font-headline">Insumos e Materiais</h2>
            </div>
            <Dialog open={isMatOpen} onOpenChange={setIsMatOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-accent print:hidden">
                  <Plus className="h-4 w-4 mr-1" />
                  Adicionar Material
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Vincular Material ao Projeto</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Selecione o Material</Label>
                    <Select onValueChange={(v) => setNewMatItem({...newMatItem, materialId: v})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um material..." />
                      </SelectTrigger>
                      <SelectContent>
                        {materials.map(m => (
                          <SelectItem key={m.id} value={m.id}>{m.name} (Estoque: {m.stock})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Quantidade Necessária</Label>
                    <Input type="number" min="1" value={newMatItem.quantity} onChange={e => setNewMatItem({...newMatItem, quantity: Number(e.target.value)})} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddMaterial}>Confirmar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead>Preço Unit.</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Subtotal</TableHead>
                  <TableHead className="text-right print:hidden">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {project.materials.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">Nenhum material adicionado.</TableCell>
                  </TableRow>
                ) : (
                  project.materials.map((pm) => {
                    const mat = materials.find(m => m.id === pm.materialId);
                    return (
                      <TableRow key={pm.materialId}>
                        <TableCell className="font-medium">{mat?.name}</TableCell>
                        <TableCell>R$ {mat?.unitCost.toFixed(2)}</TableCell>
                        <TableCell>{pm.quantity} {mat?.unit}</TableCell>
                        <TableCell className="font-semibold">R$ {((mat?.unitCost || 0) * pm.quantity).toFixed(2)}</TableCell>
                        <TableCell className="text-right print:hidden">
                          <Button variant="ghost" size="icon" onClick={() => removeMaterial(pm.materialId)} className="text-destructive h-8 w-8">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold font-headline">Mão de Obra Profissional</h2>
            </div>
            <Dialog open={isLaborOpen} onOpenChange={setIsLaborOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-accent print:hidden">
                  <Plus className="h-4 w-4 mr-1" />
                  Alocar Profissional
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Alocar Profissional ao Projeto</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Selecione o Profissional</Label>
                    <Select onValueChange={(v) => setNewLaborItem({...newLaborItem, professionalId: v})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um profissional..." />
                      </SelectTrigger>
                      <SelectContent>
                        {professionals.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.name} ({p.role})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Horas Estimadas</Label>
                    <Input type="number" min="1" value={newLaborItem.hours} onChange={e => setNewLaborItem({...newLaborItem, hours: Number(e.target.value)})} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddLabor}>Confirmar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Profissional</TableHead>
                  <TableHead>Taxa/Hora</TableHead>
                  <TableHead>Total Horas</TableHead>
                  <TableHead>Custo MDO</TableHead>
                  <TableHead className="text-right print:hidden">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {project.labor.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">Nenhum profissional alocado.</TableCell>
                  </TableRow>
                ) : (
                  project.labor.map((pl) => {
                    const prof = professionals.find(p => p.id === pl.professionalId);
                    return (
                      <TableRow key={pl.professionalId}>
                        <TableCell className="font-medium">
                          <div>
                            <p>{prof?.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase">{prof?.role}</p>
                          </div>
                        </TableCell>
                        <TableCell>R$ {prof?.hourlyRate.toFixed(2)}</TableCell>
                        <TableCell>{pl.hours} horas</TableCell>
                        <TableCell className="font-semibold">R$ {((prof?.hourlyRate || 0) * pl.hours).toFixed(2)}</TableCell>
                        <TableCell className="text-right print:hidden">
                          <Button variant="ghost" size="icon" onClick={() => removeLabor(pl.professionalId)} className="text-destructive h-8 w-8">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
