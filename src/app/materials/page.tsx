"use client";

import { useBudget } from "@/context/budget-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { useState } from "react";
import { Package, Search, Trash2, PlusCircle, ShoppingCart } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function MaterialsPage() {
  const { materials, addMaterial, deleteMaterial } = useBudget();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newMat, setNewMat] = useState({ name: "", unitCost: 0, unit: "unidade", stock: 0 });

  const filtered = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    if (!newMat.name) return;
    addMaterial(newMat);
    setNewMat({ name: "", unitCost: 0, unit: "unidade", stock: 0 });
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Estoque de Materiais</h1>
          <p className="text-muted-foreground">Controle de insumos, preços unitários e níveis de estoque.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90">
              <PlusCircle className="mr-2 h-4 w-4" />
              Novo Material
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cadastrar Material</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Material</Label>
                <Input id="name" placeholder="Ex: Cimento, Tijolo" value={newMat.name} onChange={e => setNewMat({...newMat, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="unit">Unidade de Medida</Label>
                  <Input id="unit" placeholder="saco, m³, un" value={newMat.unit} onChange={e => setNewMat({...newMat, unit: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cost">Custo Unitário (R$)</Label>
                  <Input id="cost" type="number" value={newMat.unitCost} onChange={e => setNewMat({...newMat, unitCost: Number(e.target.value)})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Estoque Inicial</Label>
                <Input id="stock" type="number" value={newMat.stock} onChange={e => setNewMat({...newMat, stock: Number(e.target.value)})} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancelar</Button>
              <Button onClick={handleAdd}>Adicionar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar materiais..." 
          className="pl-10"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Material</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead>Custo Unitário</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Nenhum material encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((mat) => (
                <TableRow key={mat.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      {mat.name}
                    </div>
                  </TableCell>
                  <TableCell>{mat.unit}</TableCell>
                  <TableCell>R$ {mat.unitCost.toFixed(2)}</TableCell>
                  <TableCell>{mat.stock}</TableCell>
                  <TableCell>
                    {mat.stock < 10 ? (
                      <Badge variant="destructive" className="flex items-center gap-1 w-fit">
                        <ShoppingCart className="h-3 w-3" />
                        Baixo
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100">Normal</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => deleteMaterial(mat.id)} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}