'use client';
import type { HistoryEvent } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Timeline, TimelineItem, TimelineConnector, TimelineHeader, TimelineIcon, TimelineTitle, TimelineDescription, TimelineContent } from '@/components/ui/timeline';
import { Badge } from '@/components/ui/badge';
import { FileText, PackagePlus, Wrench, Trash2, ShoppingCart, Users, FileUp, UserPlus } from 'lucide-react';

interface ProjectHistoryProps {
  history: HistoryEvent[];
}

const eventIcons: Record<HistoryEvent['type'], React.ReactNode> = {
    'Adición de Material': <PackagePlus className="h-4 w-4" />,
    'Adición de Herramienta': <Wrench className="h-4 w-4" />,
    'Eliminación de Material': <Trash2 className="h-4 w-4" />,
    'Eliminación de Herramienta': <Trash2 className="h-4 w-4" />,
    'Registro de Compra': <ShoppingCart className="h-4 w-4" />,
    'Asignación de Personal': <Users className="h-4 w-4" />,
    'Importación Masiva': <FileUp className="h-4 w-4" />,
    'Asignación de Material': <UserPlus className="h-4 w-4" />,
    'Asignación de Herramienta': <UserPlus className="h-4 w-4" />,
};

export function ProjectHistory({ history }: ProjectHistoryProps) {
  const getBadgeVariant = (type: HistoryEvent['type']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch(type) {
      case 'Eliminación de Material':
      case 'Eliminación de Herramienta':
        return 'destructive';
      case 'Registro de Compra':
        return 'default';
      case 'Asignación de Material':
      case 'Asignación de Herramienta':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const sortedHistory = [...history].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial Completo de Obra</CardTitle>
        <CardDescription>
          Registro de eventos y acciones importantes realizadas en este proyecto.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sortedHistory.length > 0 ? (
          <Timeline items={sortedHistory}>
            {(event: HistoryEvent) => (
              <TimelineItem key={event.id}>
                <TimelineConnector />
                <TimelineHeader>
                    <TimelineIcon>
                        {eventIcons[event.type]}
                    </TimelineIcon>
                    <TimelineTitle>
                         <Badge variant={getBadgeVariant(event.type)}>
                            {event.type}
                        </Badge>
                    </TimelineTitle>
                    <TimelineDescription>
                         {new Date(event.timestamp).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short' })}
                    </TimelineDescription>
                </TimelineHeader>
                <TimelineContent>
                    <p className="font-medium">{event.details}</p>
                    {event.justification && (
                        <p className="text-sm text-muted-foreground mt-1 p-2 bg-muted rounded-md">
                            <span className="font-semibold">Justificación:</span> {event.justification}
                        </p>
                    )}
                </TimelineContent>
              </TimelineItem>
            )}
          </Timeline>
        ) : (
          <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-md">
            <p className="text-sm text-muted-foreground">No hay eventos en el historial del proyecto.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
