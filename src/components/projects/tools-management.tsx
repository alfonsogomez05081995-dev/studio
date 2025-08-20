'use client';
import { useState, useRef, useEffect, useMemo } from 'react';
import Image from 'next/image';
import type { Tool, StaffMember, Assignment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PlusCircle, Camera, VideoOff, RefreshCw, Upload, Trash2, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { Textarea } from '../ui/textarea';

interface ToolsManagementProps {
  tools: Tool[];
  assignedStaff: StaffMember[];
  assignments: Assignment[];
  onToolAdded: (newTool: Omit<Tool, 'id'>) => void;
  onMultipleToolsAdded: (newTools: Omit<Tool, 'id'>[]) => void;
  onToolDeleted: (toolId: string, justification: string) => void;
  onToolAssigned: (toolId: string, staffId: string, quantity: number) => void;
}

export function ToolsManagement({ tools, assignedStaff, assignments, onToolAdded, onMultipleToolsAdded, onToolDeleted, onToolAssigned }: ToolsManagementProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTool, setNewTool] = useState<Omit<Tool, 'id'>>({ name: '', type: 'Manual', serialNumber: '', photoUrl: '', quantity: 1 });
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [toolToDelete, setToolToDelete] = useState<Tool | null>(null);
  const [toolToAssign, setToolToAssign] = useState<Tool | null>(null);
  const [assignmentDetails, setAssignmentDetails] = useState({ staffId: '', quantity: 1 });
  const [justification, setJustification] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const getAssignedQuantity = (toolId: string) => {
    return assignments
      .filter(a => a.type === 'tool' && a.itemId === toolId)
      .reduce((sum, a) => sum + a.quantity, 0);
  };

  const sortedTools = useMemo(() => {
    return [...tools].sort((a, b) => a.name.localeCompare(b.name));
  }, [tools]);

  useEffect(() => {
    if (isCameraOpen) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Acceso a la cámara denegado',
            description: 'Por favor, habilita los permisos de la cámara en la configuración de tu navegador.',
          });
        }
      };
      getCameraPermission();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [isCameraOpen, toast]);

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setNewTool(prev => ({ ...prev, photoUrl: dataUrl }));
        setIsCameraOpen(false);
      }
    }
  };

  const handleAddTool = () => {
    if (newTool.name && newTool.type) {
      onToolAdded(newTool);
      setNewTool({ name: '', type: 'Manual', serialNumber: '', photoUrl: '', quantity: 1 });
      setDialogOpen(false);
    }
  };
  
  const handleDeleteConfirm = () => {
    if (toolToDelete && justification) {
      onToolDeleted(toolToDelete.id, justification);
      setJustification('');
      setToolToDelete(null);
      setDeleteDialogOpen(false);
    } else {
        toast({
            variant: 'destructive',
            title: 'Justificación requerida',
            description: 'Por favor, introduce un motivo para eliminar la herramienta.',
        });
    }
  };
  
  const handleAssignConfirm = () => {
    const assignedQuantity = toolToAssign ? getAssignedQuantity(toolToAssign.id) : 0;
    const availableQuantity = toolToAssign ? toolToAssign.quantity - assignedQuantity : 0;

    if (!toolToAssign || !assignmentDetails.staffId) {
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
    
    onToolAssigned(toolToAssign.id, assignmentDetails.staffId, assignmentDetails.quantity);
    setToolToAssign(null);
    setAssignmentDetails({ staffId: '', quantity: 1 });
    setAssignDialogOpen(false);
  };

  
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

        const newTools = json.map(row => {
            const name = findColumn(row, ['nombre', 'name', 'herramienta', 'tool']);
            const type = findColumn(row, ['tipo', 'type']);
            const serialNumber = findColumn(row, ['numero de serie', 'serialnumber', 'serial']);
            const quantity = findColumn(row, ['cantidad', 'quantity']);
            
            const toolType = String(type || 'Manual');
            const finalType = (toolType.toLowerCase() === 'eléctrica' || toolType.toLowerCase() === 'electrica') ? 'Eléctrica' : 'Manual';

            return {
                name: String(name || ''),
                type: finalType,
                serialNumber: String(serialNumber || ''),
                quantity: parseInt(String(quantity), 10) || 1
            }
        }).filter(t => t.name);
        
        if (newTools.length > 0) {
            onMultipleToolsAdded(newTools);
            toast({
                title: 'Éxito',
                description: `${newTools.length} herramientas importadas correctamente.`,
            });
        } else {
            throw new Error("No se encontraron herramientas válidas en el archivo.");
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
    if (event.target) event.target.value = '';
  };
  
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Gestión de Herramientas</CardTitle>
            <CardDescription>Registro de herramientas asignadas al proyecto.</CardDescription>
          </div>
          <div className="flex gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".csv, .xlsx, .xls, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" />
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-3.5 w-3.5 mr-2" />
                Importar
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  Añadir Herramienta
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Añadir Nueva Herramienta</DialogTitle>
                  <DialogDescription>Introduce los detalles de la nueva herramienta.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nombre</Label>
                    <Input id="name" value={newTool.name} onChange={(e) => setNewTool(prev => ({ ...prev, name: e.target.value }))} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="quantity-tool" className="text-right">Cantidad</Label>
                    <Input id="quantity-tool" type="number" min="1" value={newTool.quantity} onChange={(e) => setNewTool(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipo</Label>
                    <Select value={newTool.type} onValueChange={(value: 'Eléctrica' | 'Manual') => setNewTool(prev => ({ ...prev, type: value, serialNumber: value === 'Manual' ? '' : prev.serialNumber }))}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecciona un tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Manual">Manual</SelectItem>
                        <SelectItem value="Eléctrica">Eléctrica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newTool.type === 'Eléctrica' && (
                    <>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="serial" className="text-right">Nº de Serie</Label>
                        <Input id="serial" value={newTool.serialNumber} onChange={(e) => setNewTool(prev => ({ ...prev, serialNumber: e.target.value }))} className="col-span-3" />
                      </div>
                      <div className="col-span-4">
                        <Label>Foto de la Herramienta</Label>
                        <div className="mt-2 p-2 border-2 border-dashed rounded-md text-center">
                          {isCameraOpen ? (
                            <div className="space-y-2">
                              <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                              {hasCameraPermission === false && (
                                <Alert variant="destructive">
                                    <VideoOff className="h-4 w-4" />
                                    <AlertTitle>Acceso a la cámara denegado</AlertTitle>
                                    <AlertDescription>
                                      Revisa los permisos en tu navegador.
                                    </AlertDescription>
                                  </Alert>
                              )}
                              <div className="flex gap-2 justify-center">
                                  <Button onClick={handleCapturePhoto} disabled={!hasCameraPermission}>
                                    <Camera className="mr-2 h-4 w-4" />
                                    Capturar Foto
                                  </Button>
                                  <Button variant="outline" onClick={() => setIsCameraOpen(false)}>Cancelar</Button>
                              </div>
                            </div>
                          ) : newTool.photoUrl ? (
                            <div className="relative group">
                              <Image src={newTool.photoUrl} alt="Foto de herramienta" width={400} height={300} className="rounded-md" />
                              <Button size="sm" variant="outline" className="absolute top-2 right-2 group-hover:opacity-100 opacity-0 transition-opacity" onClick={() => setIsCameraOpen(true)}>
                                  <RefreshCw className="mr-2 h-4 w-4" />
                                  Volver a tomar
                              </Button>
                            </div>
                          ) : (
                            <Button variant="outline" onClick={() => setIsCameraOpen(true)}>
                              <Camera className="mr-2 h-4 w-4" />
                              Abrir Cámara
                            </Button>
                          )}
                        </div>
                        <canvas ref={canvasRef} className="hidden" />
                      </div>
                    </>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={handleAddTool}>Añadir Herramienta</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Foto</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Nº de Serie</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Asignadas</TableHead>
                <TableHead className="text-right">Disponibles</TableHead>
                <TableHead className="text-right w-[150px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTools.map((tool) => {
                const assigned = getAssignedQuantity(tool.id);
                const available = tool.quantity - assigned;
                return (
                <TableRow key={tool.id}>
                  <TableCell>
                    {tool.photoUrl ? (
                      <Image src={tool.photoUrl} alt={tool.name} width={64} height={48} className="rounded-md object-cover" data-ai-hint="construction tool" />
                    ) : (
                      <div className="w-16 h-12 bg-muted rounded-md flex items-center justify-center text-muted-foreground">
                        <Camera className="h-6 w-6" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{tool.name}</TableCell>
                  <TableCell>{tool.type}</TableCell>
                  <TableCell>{tool.serialNumber || 'N/A'}</TableCell>
                  <TableCell className="text-right">{tool.quantity.toLocaleString('es-ES')}</TableCell>
                  <TableCell className="text-right">{assigned.toLocaleString('es-ES')}</TableCell>
                  <TableCell className="text-right font-medium text-green-600">{available.toLocaleString('es-ES')}</TableCell>
                  <TableCell className="flex gap-2 justify-end">
                     <Dialog open={assignDialogOpen && toolToAssign?.id === tool.id} onOpenChange={(isOpen) => {
                        if (!isOpen) setToolToAssign(null);
                        setAssignDialogOpen(isOpen);
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setToolToAssign(tool)} disabled={available <= 0}>
                            <UserPlus className="h-3.5 w-3.5" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Asignar "{tool.name}"</DialogTitle>
                              <DialogDescription>
                                Selecciona un miembro del personal y la cantidad a asignar. Disponible: {available.toLocaleString('es-ES')}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                               <div className="space-y-2">
                                  <Label htmlFor="staff-select-tool">Miembro del Personal</Label>
                                  <Select onValueChange={(value) => setAssignmentDetails(prev => ({...prev, staffId: value}))}>
                                      <SelectTrigger id="staff-select-tool">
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
                                  <Label htmlFor="assign-quantity-tool">Cantidad</Label>
                                  <Input 
                                    id="assign-quantity-tool" 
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
                     <AlertDialog open={deleteDialogOpen && toolToDelete?.id === tool.id} onOpenChange={(isOpen) => {
                        if (!isOpen) {
                          setToolToDelete(null);
                          setJustification('');
                        }
                        setDeleteDialogOpen(isOpen);
                       }}>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" onClick={() => setToolToDelete(tool)}>
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro de que quieres eliminar "{tool.name}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Por favor, proporciona una justificación para la eliminación.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="py-4">
                                <Label htmlFor="justification-tool">Justificación</Label>
                                <Textarea 
                                    id="justification-tool" 
                                    value={justification} 
                                    onChange={(e) => setJustification(e.target.value)} 
                                    placeholder="Ej: Herramienta rota, fin de vida útil..."
                                />
                            </div>
                            <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => { setToolToDelete(null); setDeleteDialogOpen(false); }}>Cancelar</AlertDialogCancel>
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
    </>
  );
}
