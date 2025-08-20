import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { staff } from '@/lib/placeholder-data';
import { StaffCard } from '@/components/staff/staff-card';

export default function StaffPage() {
  return (
    <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-headline text-2xl font-bold tracking-tight md:text-3xl">
          Gestión de Personal
        </h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Añadir Miembro
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {staff.map((member) => (
          <StaffCard key={member.id} member={member} />
        ))}
      </div>
    </div>
  );
}
