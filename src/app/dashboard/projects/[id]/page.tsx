import { notFound } from 'next/navigation';
import { projects } from '@/lib/placeholder-data';
import { ProjectDetailsClient } from '@/components/projects/project-details-client';

export async function generateStaticParams() {
  return projects.map((project) => ({
    id: project.id,
  }));
}

export default function ProjectDetailsPage({ params }: { params: { id: string } }) {
  const project = projects.find((p) => p.id === params.id);

  if (!project) {
    notFound();
  }

  return <ProjectDetailsClient initialProject={project} />;
}
