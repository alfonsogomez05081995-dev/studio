import { notFound } from 'next/navigation';
import { staff } from '@/lib/placeholder-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Mail, Phone, Briefcase } from 'lucide-react';

// Esta función genera las rutas estáticas para cada miembro del personal
export async function generateStaticParams() {
  return staff.map((member) => ({
    id: member.id,
  }));
}

export default function StaffDetailsPage({ params }: { params: { id: string } }) {
  const member = staff.find((p) => p.id === params.id);

  if (!member) {
    notFound();
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
        <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">{member.name}</h2>
            <p className="text-muted-foreground">{member.role}</p>
        </div>
      </div>
       <Card>
        <CardHeader className="flex flex-col md:flex-row items-start gap-6">
            <Image
              src={member.avatarUrl}
              alt={`Foto de ${member.name}`}
              width={128}
              height={128}
              className="rounded-full"
              data-ai-hint="profile picture"
            />
            <div className="w-full">
                <CardTitle className="text-2xl">{member.name}</CardTitle>
                <CardDescription className="text-lg">{member.role}</CardDescription>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <a href={`mailto:${member.email}`} className="hover:underline">{member.email}</a>
                    </div>
                    <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{member.phone}</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        <span>{member.assignedProjects} proyecto(s) asignado(s)</span>
                    </div>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <h3 className="font-headline text-lg font-semibold mb-2">Biografía</h3>
            <p className="text-base text-foreground/80">{member.bio}</p>
        </CardContent>
      </Card>
    </div>
  );
}
