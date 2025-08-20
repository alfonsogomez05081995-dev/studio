import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { projects } from '@/lib/placeholder-data';
import { ProjectCard } from '@/components/dashboard/project-card';

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-headline text-2xl font-bold tracking-tight md:text-3xl">
          Panel de Proyectos
        </h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nuevo Proyecto
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}
