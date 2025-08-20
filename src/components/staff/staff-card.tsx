import Link from 'next/link';
import Image from 'next/image';
import type { StaffMember } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User } from 'lucide-react';

interface StaffCardProps {
  member: StaffMember;
}

export function StaffCard({ member }: StaffCardProps) {
  return (
    <Card className="flex flex-col text-center items-center">
      <CardHeader>
        <Image
          src={member.avatarUrl}
          alt={`Foto de ${member.name}`}
          width={96}
          height={96}
          className="rounded-full mx-auto"
          data-ai-hint="profile picture"
        />
        <CardTitle className="font-headline text-lg mt-4">{member.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">{member.role}</p>
      </CardContent>
      <CardFooter className="w-full">
        <Button asChild variant="outline" className="w-full">
          <Link href={`/dashboard/staff/${member.id}`}>
            <User className="mr-2 h-4 w-4" />
            Ver Perfil
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
