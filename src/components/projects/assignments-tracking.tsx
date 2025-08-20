'use client';
import { useMemo } from 'react';
import type { Assignment, StaffMember, Material, Tool } from '@/lib/types';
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
import { Badge } from '@/components/ui/badge';
import { Wrench, Package } from 'lucide-react';

interface AssignmentsTrackingProps {
  assignments: Assignment[];
  staff: StaffMember[];
  materials: Material[];
  tools: Tool[];
}

export function AssignmentsTracking({ assignments, staff, materials, tools }: AssignmentsTrackingProps) {
  
  const staffMap = useMemo(() => {
    return staff.reduce((acc, member) => {
      acc[member.id] = member.name;
      return acc;
    }, {} as Record<string, string>);
  }, [staff]);

  const itemMap = useMemo(() => {
    const map: Record<string, {name: string, type: 'material' | 'tool'}> = {};
    materials.forEach(m => {
        map[m.id] = { name: m.name, type: 'material' };
    });
    tools.forEach(t => {
        map[t.id] = { name: t.name, type: 'tool' };
    });
    return map;
  }, [materials, tools]);

  const sortedAssignments = useMemo(() => {
    return [...assignments].sort((a, b) => new Date(b.assignmentDate).getTime() - new Date(a.assignmentDate).getTime());
  }, [assignments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Asignaciones</CardTitle>
        <CardDescription>
          Registro de todos los materiales y herramientas asignados al personal del proyecto.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ítem Asignado</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Asignado a</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead>Fecha de Asignación</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAssignments.length > 0 ? sortedAssignments.map((assignment) => (
              <TableRow key={assignment.id}>
                <TableCell className="font-medium">{itemMap[assignment.itemId]?.name || 'Ítem no encontrado'}</TableCell>
                <TableCell>
                  <Badge variant={assignment.type === 'material' ? 'default' : 'secondary'}>
                    {assignment.type === 'material' ? <Package className="mr-2 h-4 w-4" /> : <Wrench className="mr-2 h-4 w-4" />}
                    {assignment.type === 'material' ? 'Material' : 'Herramienta'}
                  </Badge>
                </TableCell>
                <TableCell>{staffMap[assignment.staffId] || 'Personal no encontrado'}</TableCell>
                <TableCell className="text-right">{assignment.quantity.toLocaleString('es-ES')}</TableCell>
                <TableCell>{new Date(assignment.assignmentDate).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short' })}</TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                        No se han realizado asignaciones todavía.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
