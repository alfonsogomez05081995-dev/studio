import type { StaffMember } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StaffCard } from '@/components/staff/staff-card';

interface AssignedStaffProps {
  staff: StaffMember[];
}

export function AssignedStaff({ staff }: AssignedStaffProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Asignado</CardTitle>
        <CardDescription>
          Miembros del equipo asignados a este proyecto.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {staff.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {staff.map((member) => (
              <StaffCard key={member.id} member={member} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No hay personal asignado a este proyecto.</p>
        )}
      </CardContent>
    </Card>
  );
}
