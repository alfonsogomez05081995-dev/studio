'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Project, Material, Purchase, StaffMember, Tool, HistoryEvent, Assignment } from '@/lib/types';
import { staff } from '@/lib/placeholder-data';
import { MaterialsManagement } from './materials-management';
import { PurchasesTracking } from './purchases-tracking';
import { AiTimelineAdvisor } from './ai-timeline-advisor';
import { AssignedStaff } from './assigned-staff';
import { ToolsManagement } from './tools-management';
import { ProjectHistory } from './project-history';
import { AssignmentsTracking } from './assignments-tracking';

interface ProjectTabsProps {
  project: Project;
  onProjectUpdate: (updatedProject: Project) => void;
}

export function ProjectTabs({ project, onProjectUpdate }: ProjectTabsProps) {
  
  const assignedStaffMembers = staff.filter(member => project.assignedStaffIds.includes(member.id));
  
  const addHistoryEvent = (type: HistoryEvent['type'], details: string, justification: string = '') => {
    const newEvent: HistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      details,
      justification,
    };
    
    onProjectUpdate({
        ...project,
        history: [newEvent, ...project.history]
    })
  };

  const handlePurchaseAdded = (newPurchase: Omit<Purchase, 'id' | 'materialName'>) => {
    const material = project.materials.find(m => m.id === newPurchase.materialId);
    if (!material) return;

    const fullPurchase: Purchase = {
      ...newPurchase,
      id: `pur-${Date.now()}`,
      materialName: material.name,
    };
    
    const updatedMaterials = project.materials.map(m => 
      m.id === newPurchase.materialId 
        ? { ...m, quantityPurchased: m.quantityPurchased + newPurchase.quantity }
        : m
    );

    addHistoryEvent('Registro de Compra', `Se registraron ${newPurchase.quantity} unidades de "${material.name}".`);
    
    onProjectUpdate({
        ...project,
        purchases: [fullPurchase, ...project.purchases],
        materials: updatedMaterials,
    });
  };
  
  const handleMaterialAdded = (newMaterial: Omit<Material, 'id' | 'quantityPurchased'>) => {
    const fullMaterial: Material = {
      ...newMaterial,
      id: `mat-${Date.now()}`,
      quantityPurchased: 0,
    };

    addHistoryEvent('Adición de Material', `Se añadió el material: "${newMaterial.name}".`);

     onProjectUpdate({
        ...project,
        materials: [fullMaterial, ...project.materials],
    });
  };
  
  const handleMultipleMaterialsAdded = (newMaterials: Omit<Material, 'id' | 'quantityPurchased'>[]) => {
    let updatedMaterials = [...project.materials];
    const materialsToAdd: Material[] = [];
    let addedCount = 0;
    let updatedCount = 0;

    newMaterials.forEach((newMaterial, index) => {
      const existingMaterialIndex = updatedMaterials.findIndex(
        m => m.name.toLowerCase() === newMaterial.name.toLowerCase()
      );

      if (existingMaterialIndex !== -1) {
        const existingMaterial = updatedMaterials[existingMaterialIndex];
        updatedMaterials[existingMaterialIndex] = {
          ...existingMaterial,
          quantityRequired: existingMaterial.quantityRequired + newMaterial.quantityRequired,
        };
        updatedCount++;
      } else {
         const isAlreadyInToAddList = materialsToAdd.some(
          (m) => m.name.toLowerCase() === newMaterial.name.toLowerCase()
        );
        if (!isAlreadyInToAddList) {
           materialsToAdd.push({
            ...newMaterial,
            id: `mat-${Date.now()}-${index}`,
            quantityPurchased: 0,
          });
          addedCount++;
        }
      }
    });
    
    if (addedCount > 0 || updatedCount > 0) {
        addHistoryEvent('Importación Masiva', `${addedCount} materiales añadidos y ${updatedCount} actualizados.`);
    }

    onProjectUpdate({
      ...project,
      materials: [...materialsToAdd, ...updatedMaterials],
    });
  };
  
  const handleMaterialDeleted = (materialId: string, justification: string) => {
    const materialToDelete = project.materials.find(m => m.id === materialId);
    if (materialToDelete) {
        addHistoryEvent('Eliminación de Material', `Se eliminó el material: "${materialToDelete.name}"`, justification);
        onProjectUpdate({
            ...project,
            materials: project.materials.filter(m => m.id !== materialId),
        });
    }
  };

  const handleToolAdded = (newTool: Omit<Tool, 'id'>) => {
    const fullTool: Tool = {
      ...newTool,
      id: `tool-${Date.now()}`,
    };
    addHistoryEvent('Adición de Herramienta', `Se añadió la herramienta: "${newTool.name}".`);
    onProjectUpdate({
        ...project,
        tools: [fullTool, ...project.tools],
    });
  };

  const handleMultipleToolsAdded = (newTools: Omit<Tool, 'id'>[]) => {
     let toolsToUpdate = [...project.tools];
     const toolsToAdd: Tool[] = [];
     let addedCount = 0;
     let updatedCount = 0;

     newTools.forEach((newTool, index) => {
       const existingToolIndex = toolsToUpdate.findIndex(
         t => t.name.toLowerCase() === newTool.name.toLowerCase()
       );
       
       const isAlreadyInAddList = toolsToAdd.find(
         t => t.name.toLowerCase() === newTool.name.toLowerCase()
       );

       if (existingToolIndex !== -1) {
            const existingTool = toolsToUpdate[existingToolIndex];
            toolsToUpdate[existingToolIndex] = {
                ...existingTool,
                quantity: existingTool.quantity + newTool.quantity,
            };
            updatedCount++;
       } else if (!isAlreadyInAddList) {
         toolsToAdd.push({
           ...newTool,
           id: `tool-${Date.now()}-${index}`,
         });
         addedCount++;
       }
     });

    if (toolsToAdd.length > 0) {
      addHistoryEvent('Importación Masiva', `${addedCount} herramientas añadidas y ${updatedCount} actualizadas desde archivo.`);
    }

    onProjectUpdate({
        ...project,
        tools: [...toolsToAdd, ...toolsToUpdate],
    });
  };
  
  const handleToolDeleted = (toolId: string, justification: string) => {
    const toolToDelete = project.tools.find(t => t.id === toolId);
    if (toolToDelete) {
      addHistoryEvent('Eliminación de Herramienta', `Se eliminó la herramienta: "${toolToDelete.name}"`, justification);
      onProjectUpdate({
          ...project,
          tools: project.tools.filter(t => t.id !== toolId),
      });
    }
  };

  const handleMaterialAssigned = (materialId: string, staffId: string, quantity: number) => {
    const material = project.materials.find(m => m.id === materialId);
    const staffMember = assignedStaffMembers.find(s => s.id === staffId);
    if (!material || !staffMember) return;

    const newAssignment: Assignment = {
      id: `asgn-${Date.now()}`,
      itemId: materialId,
      staffId,
      quantity,
      assignmentDate: new Date().toISOString(),
      type: 'material',
    };

    addHistoryEvent('Asignación de Material', `${quantity} unidad(es) de "${material.name}" asignada(s) a ${staffMember.name}.`);

    onProjectUpdate({
        ...project,
        assignments: [newAssignment, ...project.assignments],
    });
  };

  const handleToolAssigned = (toolId: string, staffId: string, quantity: number) => {
    const tool = project.tools.find(t => t.id === toolId);
    const staffMember = assignedStaffMembers.find(s => s.id === staffId);
    if (!tool || !staffMember) return;

    const newAssignment: Assignment = {
      id: `asgn-${Date.now()}`,
      itemId: toolId,
      staffId,
      quantity,
      assignmentDate: new Date().toISOString(),
      type: 'tool',
    };

    addHistoryEvent('Asignación de Herramienta', `${quantity} unidad(es) de "${tool.name}" asignada(s) a ${staffMember.name}.`);

    onProjectUpdate({
        ...project,
        assignments: [newAssignment, ...project.assignments],
    });
  };


  return (
    <Tabs defaultValue="materials" className="space-y-4">
      <TabsList>
        <TabsTrigger value="materials">Materiales</TabsTrigger>
        <TabsTrigger value="purchases">Compras</TabsTrigger>
        <TabsTrigger value="tools">Herramientas</TabsTrigger>
        <TabsTrigger value="assignments">Asignaciones</TabsTrigger>
        <TabsTrigger value="staff">Personal</TabsTrigger>
        <TabsTrigger value="history">Historial</TabsTrigger>
        <TabsTrigger value="ai-advisor">Asesor IA de Cronograma</TabsTrigger>
      </TabsList>
      <TabsContent value="materials" className="space-y-4">
        <MaterialsManagement 
          materials={project.materials} 
          purchases={project.purchases} 
          assignedStaff={assignedStaffMembers}
          assignments={project.assignments}
          onMaterialAdded={handleMaterialAdded} 
          onMultipleMaterialsAdded={handleMultipleMaterialsAdded} 
          onMaterialDeleted={handleMaterialDeleted}
          onMaterialAssigned={handleMaterialAssigned}
        />
      </TabsContent>
      <TabsContent value="purchases" className="space-y-4">
        <PurchasesTracking purchases={project.purchases} materials={project.materials} onPurchaseAdded={handlePurchaseAdded} />
      </TabsContent>
       <TabsContent value="tools" className="space-y-4">
        <ToolsManagement 
          tools={project.tools} 
          assignedStaff={assignedStaffMembers}
          assignments={project.assignments}
          onToolAdded={handleToolAdded} 
          onMultipleToolsAdded={handleMultipleToolsAdded} 
          onToolDeleted={handleToolDeleted}
          onToolAssigned={handleToolAssigned}
        />
      </TabsContent>
       <TabsContent value="assignments" className="space-y-4">
        <AssignmentsTracking
            assignments={project.assignments}
            staff={assignedStaffMembers}
            materials={project.materials}
            tools={project.tools}
        />
       </TabsContent>
       <TabsContent value="staff" className="space-y-4">
        <AssignedStaff staff={assignedStaffMembers} />
      </TabsContent>
       <TabsContent value="history" className="space-y-4">
        <ProjectHistory history={project.history} />
      </TabsContent>
      <TabsContent value="ai-advisor" className="space-y-4">
        <AiTimelineAdvisor project={project} purchases={project.purchases} />
      </TabsContent>
    </Tabs>
  );
}
