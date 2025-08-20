import Link from 'next/link';
import type { Project } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpRight } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const totalRequired = project.materials.reduce((sum, m) => sum + m.quantityRequired, 0);
  const totalPurchased = project.materials.reduce((sum, m) => sum + m.quantityPurchased, 0);
  const completionPercentage = totalRequired > 0 ? (totalPurchased / totalRequired) * 100 : 100;

  const getStatusVariant = (status: Project['status']) => {
    switch (status) {
      case 'En Curso':
        return 'default';
      case 'Retrasado':
        return 'destructive';
      case 'Completado':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="font-headline text-lg">{project.name}</CardTitle>
          <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
        </div>
        <CardDescription>Adquisición de Materiales</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex justify-between text-sm text-muted-foreground mb-1">
          <span>Progreso</span>
          <span>{Math.round(completionPercentage)}%</span>
        </div>
        <Progress value={completionPercentage} aria-label={`${Math.round(completionPercentage)}% de materiales adquiridos`} />
        <p className="text-sm text-muted-foreground mt-2">
          {totalPurchased.toLocaleString('es-ES')} / {totalRequired.toLocaleString('es-ES')} unidades compradas
        </p>
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/dashboard/projects/${project.id}`}>
            Ver Proyecto
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
