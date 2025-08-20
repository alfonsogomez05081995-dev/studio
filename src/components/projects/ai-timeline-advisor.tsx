'use client';

import { useState } from 'react';
import type { Project, Purchase } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Wand2 } from 'lucide-react';
import { getTimelineSuggestion } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

interface AiTimelineAdvisorProps {
  project: Project;
  purchases: Purchase[];
}

export function AiTimelineAdvisor({ project, purchases }: AiTimelineAdvisorProps) {
  const [timeline, setTimeline] = useState(project.timeline);
  const [goals, setGoals] = useState(project.goals);
  const [suggestion, setSuggestion] = useState<{ suggestedTimelineUpdates: string; reasoning: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const formatPurchases = (purchases: Purchase[]) => {
    return purchases.map(p => `${p.quantity} unidades de ${p.materialName} el ${p.purchaseDate}`).join('; ');
  };

  const handleGenerateSuggestion = async () => {
    setIsLoading(true);
    setSuggestion(null);

    const input = {
      projectTimeline: timeline,
      materialPurchases: formatPurchases(purchases),
      projectGoals: goals,
    };

    const result = await getTimelineSuggestion(input);

    if (result.success && result.data) {
      setSuggestion(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'No se pudo generar la sugerencia de cronograma.',
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Asesor de Cronograma con IA</CardTitle>
          <CardDescription>
            Obtén sugerencias de la IA para optimizar el cronograma de tu proyecto en función de las compras de materiales.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="timeline">Cronograma Actual del Proyecto</Label>
            <Textarea id="timeline" value={timeline} onChange={(e) => setTimeline(e.target.value)} rows={4} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goals">Objetivos del Proyecto</Label>
            <Textarea id="goals" value={goals} onChange={(e) => setGoals(e.target.value)} rows={3} />
          </div>
          <Button onClick={handleGenerateSuggestion} disabled={isLoading}>
            <Wand2 className="mr-2 h-4 w-4" />
            {isLoading ? 'Generando...' : 'Generar Sugerencia'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sugerencia</CardTitle>
          <CardDescription>
            Las actualizaciones sugeridas por la IA y su razonamiento aparecerán aquí.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-6 w-1/4 mt-4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : suggestion ? (
            <div>
              <h3 className="font-semibold mb-2 font-headline">Actualizaciones Sugeridas</h3>
              <p className="text-sm whitespace-pre-wrap bg-muted p-3 rounded-md">
                {suggestion.suggestedTimelineUpdates}
              </p>
              <h3 className="font-semibold mt-4 mb-2 font-headline">Razonamiento</h3>
              <p className="text-sm whitespace-pre-wrap bg-muted p-3 rounded-md">
                {suggestion.reasoning}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-md">
              <p className="text-sm text-muted-foreground">Aún no se ha generado ninguna sugerencia.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
