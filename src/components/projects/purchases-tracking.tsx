'use client';

import { useState } from 'react';
import type { Purchase, Material } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PurchasesTrackingProps {
  purchases: Purchase[];
  materials: Material[];
  onPurchaseAdded: (newPurchase: Omit<Purchase, 'id' | 'materialName'>) => void;
}

export function PurchasesTracking({ purchases, materials, onPurchaseAdded }: PurchasesTrackingProps) {
  const [open, setOpen] = useState(false);
  const [newPurchase, setNewPurchase] = useState({
    materialId: '',
    quantity: 0,
    price: 0,
    purchaseDate: new Date().toISOString().split('T')[0],
  });

  const handleAddPurchase = () => {
    if (newPurchase.materialId && newPurchase.quantity > 0 && newPurchase.price > 0) {
      onPurchaseAdded(newPurchase);
      setNewPurchase({ materialId: '', quantity: 0, price: 0, purchaseDate: new Date().toISOString().split('T')[0] });
      setOpen(false);
    }
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Historial de Compras</CardTitle>
          <CardDescription>Registro de todas las compras de materiales para el proyecto.</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              Registrar Compra
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nueva Compra</DialogTitle>
              <DialogDescription>Introduce los detalles de la nueva compra de material.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="material" className="text-right">Material</Label>
                <Select onValueChange={(value) => setNewPurchase(prev => ({...prev, materialId: value}))}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecciona un material" />
                  </SelectTrigger>
                  <SelectContent>
                    {materials.map(material => (
                      <SelectItem key={material.id} value={material.id}>{material.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="quantity" className="text-right">Cantidad</Label>
                <Input id="quantity" type="number" value={newPurchase.quantity} onChange={(e) => setNewPurchase(prev => ({...prev, quantity: parseInt(e.target.value) || 0}))} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">Precio Total</Label>
                <Input id="price" type="number" value={newPurchase.price} onChange={(e) => setNewPurchase(prev => ({...prev, price: parseFloat(e.target.value) || 0}))} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">Fecha de Compra</Label>
                <Input id="date" type="date" value={newPurchase.purchaseDate} onChange={(e) => setNewPurchase(prev => ({...prev, purchaseDate: e.target.value}))} className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddPurchase}>Registrar Compra</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Material</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead>Fecha de Compra</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell className="font-medium">{purchase.materialName}</TableCell>
                <TableCell className="text-right">{purchase.quantity.toLocaleString('es-ES')}</TableCell>
                <TableCell className="text-right">${purchase.price.toLocaleString('es-ES')}</TableCell>
                <TableCell>{new Date(purchase.purchaseDate).toLocaleDateString('es-ES')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
