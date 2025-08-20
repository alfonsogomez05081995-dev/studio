'use client';
import { useState, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { PlusCircle, History, Upload, Trash2, UserPlus } from 'lucide-react';
import type { Material, Purchase, StaffMember, Assignment } from '@/lib/types';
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface MaterialsManagementProps {
  materials: Material[];
  purchases: Purchase[];
  assignedStaff: StaffMember[];
  assignments: Assignment[];
  onMaterialAdded: (newMaterial: Omit<Material, 'id' | 'quantityPurchased'>) => void;
  onMultipleMaterialsAdded: (newMaterials: Omit<Material, 'id' | 'quantityPurchased'>[]) => void;
  onMaterialDeleted: (materialId: string, justification: string) => void;
  onMaterialAssigned: (materialId: string, staffId: string, quantity: number) => void;
}

export function MaterialsManagement({ materials, purchases, assignedStaff, assignments, onMaterialAdded, onMultipleMaterialsAdded, onMaterialDeleted, onMaterialAssigned }: MaterialsManagementProps) {
  const [addMaterialDialogOpen, setAddMaterialDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);
  const [materialToAssign, setMaterialToAssign] = useState<Material | null>(null);
  const [assignmentDetails, setAssignmentDetails] = useState({ staffId: '', quantity: 1 });
  const [justification, setJustification] = useState('');
  const [newMaterial, setNewMaterial] = useState({ name: '', description: '', quantityRequired: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const getAssignedQuantity = (materialId: string) => {
    return assignments
      .filter(a => a.type === 'material' && a.itemId === materialId)
      .reduce((sum, a) => sum + a.quantity, 0);
  };

  const sortedMaterials = useMemo(() => {
    return [...materials].sort((a, b) => a.name.localeCompare(b.name));
  }, [materials]);

  const handleAddMaterial = () => {
    if (newMaterial.name && newMaterial.quantityRequired > 0) {
      onMaterialAdded(newMaterial);
      setNewMaterial({ name: '', description: '', quantityRequired: 0 });
      setAddMaterialDialogOpen(false);
    }
  };

  const openHistory = (material: Material) => {
    setSelectedMaterial(material);
    setHistoryDialogOpen(true);
  };
  
  const handleDeleteConfirm = () => {
    if (materialToDelete && justification) {
      onMaterialDeleted(materialToDelete.id, justification);
      setJustification('');
      setMaterialToDelete(null);
      setDeleteDialogOpen(false);
    } else {
        toast({
            variant: 'destructive',
            title: 'Justificación requerida',
            description: 'Por favor, introduce un motivo para eliminar el material.',
        });
    }
  };
  
  const handleAssignConfirm = () => {
    const assignedQuantity = materialToAssign ? getAssignedQuantity(materialToAssign.id) : 0;
    const availableQuantity = materialToAssign ? materialToAssign.quantityPurchased - assignedQuantity : 0;

    if (!materialToAssign || !assignmentDetails.staffId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Por favor, selecciona un miembro del personal.' });
      return;
    }
    if (assignmentDetails.quantity <= 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'La cantidad debe ser mayor que cero.' });
      return;
    }
    if (assignmentDetails.quantity > availableQuantity) {
        toast({ variant: 'destructive', title: 'Error', description: `No puedes asignar más de la cantidad disponible (${availableQuantity}).` });
        return;
    }
    
    onMaterialAssigned(materialToAssign.id, assignmentDetails.staffId, assignmentDetails.quantity);
    setMaterialToAssign(null);
    setAssignmentDetails({ staffId: '', quantity: 1 });
    setAssignDialogOpen(false);
  };

  const getPurchasesForMaterial = (materialId: string) => {
    return purchases.filter(p => p.materialId === materialId);
  }
  
  const findColumn = (row: any, possibleNames: string[]): any => {
    const keys = Object.keys(row).map(k => ({ original: k, lower: k.toLowerCase().trim() }));
    for (const name of possibleNames) {
      const lowerName = name.toLowerCase().trim();
      const key = keys.find(k => k.lower === lowerName);
      if (key) {
        return row[key.original];
      }
    }
    return undefined;
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];
        
        const newMaterials = json.map(row => {
          const name = findColumn(row, ['nombre', 'name', 'material']);
          const description = findColumn(row, ['descripcion', 'description']);
          const quantityRequired = findColumn(row, ['cantidad requerida', 'quantityrequired', 'cantidad', 'quantity']);

          return {
            name: String(name || ''),
            description: String(description || ''),
            quantityRequired: parseInt(String(quantityRequired), 10) || 0
          }
        }).filter(m => m.name && m.quantityRequired > 0);

        if (newMaterials.length > 0) {
            onMultipleMaterialsAdded(newMaterials);
            toast({
                title: 'Éxito',
                description: `${newMaterials.length} materiales importados correctamente.`,
            });
        } else {
            throw new Error("No se encontraron materiales válidos en el archivo.");
        }
      } catch (error) {
        console.error("Error al importar:", error);
        toast({
            variant: 'destructive',
            title: 'Error de Importación',
            description: 'El archivo no tiene el formato correcto o no contiene datos válidos.',
        });
      }
    };
    reader.readAsArrayBuffer(file);
    if (event.target) event.target.value = ''; // Reset file input
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Gestión de Materiales</CardTitle>
            <CardDescription>
              Lista de materiales requeridos y su progreso de adquisición.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".csv, .xlsx, .xls, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" />
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-3.5 w-3.5 mr-2" />
                Importar
            </Button>
            <Dialog open={addMaterialDialogOpen} onOpenChange={setAddMaterialDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  Añadir Material
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Añadir Nuevo Material</DialogTitle>
                  <DialogDescription>
                    Introduce los detalles del nuevo material.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nombre</Label>
                    <Input id="name" value={newMaterial.name} onChange={(e) => setNewMaterial(prev => ({ ...prev, name: e.target.value }))} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Descripción</Label>
                    <Textarea id="description" value={newMaterial.description} onChange={(e) => setNewMaterial(prev => ({ ...prev, description: e.target.value }))} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="quantity" className="text-right">Cantidad Requerida</Label>
                    <Input id="quantity" type="number" value={newMaterial.quantityRequired} onChange={(e) => setNewMaterial(prev => ({ ...prev, quantityRequired: parseInt(e.target.value) || 0 }))} className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddMaterial}>Añadir Material</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material</TableHead>
                <TableHead className="w-[200px]">Progreso Compra</TableHead>
                <TableHead className="text-right">Requerido</TableHead>
                <TableHead className="text-right">Comprado</TableHead>
                <TableHead className="text-right">Asignado</TableHead>
                <TableHead className="text-right">Disponible</TableHead>
                <TableHead className="text-right w-[280px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedMaterials.map((material) => {
                const progress = material.quantityRequired > 0 ? (material.quantityPurchased / material.quantityRequired) * 100 : 100;
                const assigned = getAssignedQuantity(material.id);
                const available = material.quantityPurchased - assigned;
                return (
                  <TableRow key={material.id}>
                    <TableCell className="font-medium">{material.name}</TableCell>
                     <TableCell>
                      <div className="flex items-center gap-2">
                          <Progress value={progress} className="h-2" />
                          <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{material.quantityRequired.toLocaleString('es-ES')}</TableCell>
                    <TableCell className="text-right">{material.quantityPurchased.toLocaleString('es-ES')}</TableCell>
                    <TableCell className="text-right">{assigned.toLocaleString('es-ES')}</TableCell>
                    <TableCell className="text-right font-medium text-green-600">{available.toLocaleString('es-ES')}</TableCell>
                    <TableCell className="flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => openHistory(material)}>
                        <History className="mr-2 h-3.5 w-3.5" />
                        Historial
                      </Button>
                      <Dialog open={assignDialogOpen && materialToAssign?.id === material.id} onOpenChange={(isOpen) => {
                        if (!isOpen) setMaterialToAssign(null);
                        setAssignDialogOpen(isOpen);
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setMaterialToAssign(material)} disabled={available <= 0}>
                            <UserPlus className="mr-2 h-3.5 w-3.5" />
                            Asignar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Asignar "{material.name}"</DialogTitle>
                              <DialogDescription>
                                Selecciona un miembro del personal y la cantidad a asignar. Disponible: {available.toLocaleString('es-ES')}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                               <div className="space-y-2">
                                  <Label htmlFor="staff-select">Miembro del Personal</Label>
                                  <Select onValueChange={(value) => setAssignmentDetails(prev => ({...prev, staffId: value}))}>
                                      <SelectTrigger id="staff-select">
                                          <SelectValue placeholder="Selecciona un miembro del equipo" />
                                      </SelectTrigger>
                                      <SelectContent>
                                          {assignedStaff.map(staff => (
                                              <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                          ))}
                                      </SelectContent>
                                  </Select>
                               </div>
                               <div className="space-y-2">
                                  <Label htmlFor="assign-quantity">Cantidad</Label>
                                  <Input 
                                    id="assign-quantity" 
                                    type="number" 
                                    value={assignmentDetails.quantity} 
                                    onChange={(e) => setAssignmentDetails(prev => ({...prev, quantity: parseInt(e.target.value) || 1}))}
                                    min="1"
                                    max={available}
                                  />
                               </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancelar</Button>
                              <Button onClick={handleAssignConfirm}>Confirmar Asignación</Button>
                            </DialogFooter>
                        </DialogContent>
                      </Dialog>

                       <AlertDialog open={deleteDialogOpen && materialToDelete?.id === material.id} onOpenChange={(isOpen) => {
                        if (!isOpen) {
                          setMaterialToDelete(null);
                          setJustification('');
                        }
                        setDeleteDialogOpen(isOpen);
                       }}>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" onClick={() => setMaterialToDelete(material)}>
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro de que quieres eliminar "{material.name}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Por favor, proporciona una justificación para la eliminación.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="py-4">
                                <Label htmlFor="justification">Justificación</Label>
                                <Textarea 
                                    id="justification" 
                                    value={justification} 
                                    onChange={(e) => setJustification(e.target.value)} 
                                    placeholder="Ej: Material duplicado, ya no es necesario..."
                                />
                            </div>
                            <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => { setMaterialToDelete(null); setDeleteDialogOpen(false); }}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteConfirm} disabled={!justification}>Eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Historial de Compras: {selectedMaterial?.name}</DialogTitle>
            <DialogDescription>
              Un desglose de todas las compras realizadas para este material.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Requerido</p>
                    <p className="text-2xl font-bold">{(selectedMaterial?.quantityRequired || 0).toLocaleString('es-ES')}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Comprado</p>
                    <p className="text-2xl font-bold text-green-600">{(selectedMaterial?.quantityPurchased || 0).toLocaleString('es-ES')}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Pendiente</p>
                    <p className="text-2xl font-bold text-destructive">{(selectedMaterial ? selectedMaterial.quantityRequired - selectedMaterial.quantityPurchased : 0).toLocaleString('es-ES')}</p>
                </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha de Compra</TableHead>
                  <TableHead className="text-right">Cantidad</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedMaterial && getPurchasesForMaterial(selectedMaterial.id).length > 0 ? (
                  getPurchasesForMaterial(selectedMaterial.id).map(purchase => (
                    <TableRow key={purchase.id}>
                      <TableCell>{new Date(purchase.purchaseDate).toLocaleDateString('es-ES')}</TableCell>
                      <TableCell className="text-right">{purchase.quantity.toLocaleString('es-ES')}</TableCell>
                      <TableCell className="text-right">${purchase.price.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">No se han registrado compras para este material.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryDialogOpen(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
