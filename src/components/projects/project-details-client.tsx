'use client';

import { useState, useEffect } from 'react';
import type { Project } from '@/lib/types';
import { staff } from '@/lib/placeholder-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { ProjectTabs } from '@/components/projects/project-tabs';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';

interface ProjectDetailsClientProps {
  initialProject: Project;
}

export function ProjectDetailsClient({ initialProject }: ProjectDetailsClientProps) {
  const [project, setProject] = useState<Project>(initialProject);

  useEffect(() => {
    setProject(initialProject);
  }, [initialProject]);
  
  const assignedStaff = staff.filter(member => project.assignedStaffIds.includes(member.id));

  const handleExportData = () => {
    if (!project) return;
    
    const zip = new JSZip();

    // 1. Personal Asignado
    const staffData = assignedStaff.map(({ id, bio, ...rest }) => rest);
    const staffSheet = XLSX.utils.json_to_sheet(staffData);
    const staffWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(staffWb, staffSheet, 'Personal');
    const staffExcel = XLSX.write(staffWb, { bookType: 'xlsx', type: 'array' });
    zip.file('personal_asignado.xlsx', staffExcel);
    
    // 2. Materiales Requeridos
    const materialsData = project.materials.map(({ id, ...rest }) => rest);
    const materialsSheet = XLSX.utils.json_to_sheet(materialsData);
    const materialsWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(materialsWb, materialsSheet, 'Materiales');
    const materialsExcel = XLSX.write(materialsWb, { bookType: 'xlsx', type: 'array' });
    zip.file('materiales_requeridos.xlsx', materialsExcel);
    
    // 3. Herramientas
    const toolsData = project.tools.map(({ id, photoUrl, ...rest }) => rest);
    const toolsSheet = XLSX.utils.json_to_sheet(toolsData);
    const toolsWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(toolsWb, toolsSheet, 'Herramientas');
    const toolsExcel = XLSX.write(toolsWb, { bookType: 'xlsx', type: 'array' });
    zip.file('herramientas.xlsx', toolsExcel);
    
    // 4. Historial de Compras
    const purchasesData = project.purchases.map(({ id, materialId, ...rest }) => rest);
    const purchasesSheet = XLSX.utils.json_to_sheet(purchasesData);
    const purchasesWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(purchasesWb, purchasesSheet, 'Compras');
    const purchasesExcel = XLSX.write(purchasesWb, { bookType: 'xlsx', type: 'array' });
    zip.file('historial_de_compras.xlsx', purchasesExcel);

    // 5. Historial del proyecto
    const historyData = project.history.map(({ id, ...rest }) => rest);
    const historySheet = XLSX.utils.json_to_sheet(historyData);
    const historyWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(historyWb, historySheet, 'Historial');
    const historyExcel = XLSX.write(historyWb, { bookType: 'xlsx', type: 'array' });
    zip.file('historial_del_proyecto.xlsx', historyExcel);


    zip.generateAsync({ type: 'blob' }).then((content) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `proyecto_${project.name.replace(/\s/g, '_')}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };
  
  const getStatusVariant = (status: (typeof project.status)) => {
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
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">{project.name}</h2>
            <Badge variant={getStatusVariant(project.status)} className="mt-2">{project.status}</Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={handleExportData}>
            <Download className="mr-2 h-4 w-4" />
            Exportar Datos
          </Button>
        </div>
      </div>
      <ProjectTabs project={project} onProjectUpdate={setProject} />
    </div>
  );
}
