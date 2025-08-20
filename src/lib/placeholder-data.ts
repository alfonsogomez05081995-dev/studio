import type { Project, StaffMember } from './types';

export const staff: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Elena García',
    role: 'Jefa de Proyecto',
    avatarUrl: 'https://placehold.co/128x128.png',
    email: 'elena.garcia@constructpro.com',
    phone: '+1 (555) 123-4567',
    assignedProjects: 2,
    bio: 'Jefa de proyecto con 15 años de experiencia en la gestión de proyectos de construcción a gran escala. Especializada en la construcción de rascacielos y desarrollo comercial. Apasionada por la construcción sostenible y la arquitectura innovadora.'
  },
  {
    id: 'staff-2',
    name: 'Carlos Martínez',
    role: 'Arquitecto Principal',
    avatarUrl: 'https://placehold.co/128x128.png',
    email: 'carlos.martinez@constructpro.com',
    phone: '+1 (555) 234-5678',
    assignedProjects: 3,
    bio: 'Arquitecto principal innovador con buen ojo para el diseño moderno. Ha liderado el diseño de varios proyectos galardonados, centrándose en la integración de la funcionalidad con el atractivo estético. Competente en AutoCAD, Revit y SketchUp.'
  },
  {
    id: 'staff-3',
    name: 'Sofía Rodríguez',
    role: 'Ingeniera Estructural',
    avatarUrl: 'https://placehold.co/128x128.png',
    email: 'sofia.rodriguez@constructpro.com',
    phone: '+1 (555) 345-6789',
    assignedProjects: 4,
    bio: 'Ingeniera estructural altamente cualificada responsable de garantizar la seguridad y estabilidad de nuestras construcciones. Experta en el análisis de materiales y el diseño de sistemas de soporte de carga. Tiene una maestría en Ingeniería Civil.'
  },
  {
    id: 'staff-4',
    name: 'Javier Pérez',
    role: 'Director de Obra',
    avatarUrl: 'https://placehold.co/128x128.png',
    email: 'javier.perez@constructpro.com',
    phone: '+1 (555) 456-7890',
    assignedProjects: 1,
    bio: 'Director de obra experimentado que supervisa las operaciones diarias en el lugar de trabajo. Garantiza que los proyectos se completen a tiempo, dentro del presupuesto y de acuerdo con las especificaciones. Excelentes habilidades de liderazgo y resolución de problemas.'
  },
];

export const projects: Project[] = [
  {
    id: 'proj-1',
    name: 'Torre de Oficinas en el Centro',
    status: 'En Curso',
    assignedStaffIds: ['staff-1', 'staff-2', 'staff-3'],
    materials: [
      { id: 'mat-1-1', name: 'Vigas de Acero', description: 'Vigas en I para soporte estructural', quantityRequired: 500, quantityPurchased: 300 },
      { id: 'mat-1-2', name: 'Mezcla de Concreto', description: 'Alta resistencia, 5000 PSI', quantityRequired: 1000, quantityPurchased: 800 },
      { id: 'mat-1-3', name: 'Paneles de Vidrio', description: 'Paneles de vidrio para muro cortina', quantityRequired: 2000, quantityPurchased: 1200 },
    ],
    purchases: [
        { id: 'pur-1-1', materialId: 'mat-1-1', materialName: 'Vigas de Acero', quantity: 300, price: 150000, purchaseDate: '2024-06-15' },
        { id: 'pur-1-2', materialId: 'mat-1-2', materialName: 'Mezcla de Concreto', quantity: 800, price: 80000, purchaseDate: '2024-06-20' },
        { id: 'pur-1-3', materialId: 'mat-1-3', materialName: 'Paneles de Vidrio', quantity: 1200, price: 240000, purchaseDate: '2024-07-01' },
    ],
    tools: [
      { id: 'tool-1-1', name: 'Taladro Percutor', type: 'Eléctrica', serialNumber: 'DEW-789-XYZ', photoUrl: 'https://placehold.co/400x300.png', quantity: 10 },
      { id: 'tool-1-2', name: 'Juego de Martillos', type: 'Manual', quantity: 25 },
    ],
    timeline: 'Cimientos: Jul-Ago 2024, Estructura: Sep-Nov 2024, Revestimiento Exterior: Dic 2024 - Feb 2025.',
    goals: 'Completar la estructura para el primer trimestre de 2025. Lograr la certificación LEED Gold.',
    history: [],
    assignments: []
  },
  {
    id: 'proj-2',
    name: 'Desarrollo de Viviendas Suburbanas',
    status: 'Retrasado',
    assignedStaffIds: ['staff-1', 'staff-4'],
    materials: [
      { id: 'mat-2-1', name: 'Madera', description: 'Madera para entramado de 2x4 y 2x6', quantityRequired: 10000, quantityPurchased: 5000 },
      { id: 'mat-2-2', name: 'Tejas para Techo', description: 'Tejas de asfalto, garantía de 30 años', quantityRequired: 800, quantityPurchased: 400 },
      { id: 'mat-2-3', name: 'Placas de Yeso', description: 'Placas de 4x8, 1/2 pulgada', quantityRequired: 5000, quantityPurchased: 2000 },
    ],
    purchases: [
        { id: 'pur-2-1', materialId: 'mat-2-1', materialName: 'Madera', quantity: 5000, price: 25000, purchaseDate: '2024-07-10' },
        { id: 'pur-2-2', materialId: 'mat-2-2', materialName: 'Tejas para Techo', quantity: 400, price: 12000, purchaseDate: '2024-07-15' },
        { id: 'pur-2-3', materialId: 'mat-2-3', materialName: 'Placas de Yeso', quantity: 2000, price: 20000, purchaseDate: '2024-07-20' },
    ],
    tools: [
        { id: 'tool-2-1', name: 'Sierra Circular', type: 'Eléctrica', serialNumber: 'MAK-123-ABC', photoUrl: 'https://placehold.co/400x300.png', quantity: 15 },
    ],
    timeline: 'Entramado Fase 1: Jul 2024, Techado Fase 1: Ago 2024. Proyecto retrasado por problemas de suministro de madera.',
    goals: 'Completar 50 viviendas para fin de año. Mantener altos estándares de calidad en todas las unidades.',
    history: [],
    assignments: []
  },
  {
    id: 'proj-3',
    name: 'Proyecto de Renovación de Puente',
    status: 'Completado',
    assignedStaffIds: ['staff-3', 'staff-4'],
    materials: [
      { id: 'mat-3-1', name: 'Varillas de Refuerzo', description: 'Barras de refuerzo de grado 60', quantityRequired: 2000, quantityPurchased: 2000 },
      { id: 'mat-3-2', name: 'Recubrimiento Epoxi', description: 'Recubrimiento resistente a la corrosión', quantityRequired: 500, quantityPurchased: 500 },
    ],
    purchases: [
        { id: 'pur-3-1', materialId: 'mat-3-1', materialName: 'Varillas de Refuerzo', quantity: 2000, price: 40000, purchaseDate: '2024-04-01' },
        { id: 'pur-3-2', materialId: 'mat-3-2', materialName: 'Recubrimiento Epoxi', quantity: 500, price: 15000, purchaseDate: '2024-04-10' },
    ],
    tools: [],
    timeline: 'Proyecto completado antes de lo previsto en junio de 2024.',
    goals: 'Reforzar la estructura del puente para cumplir con los nuevos códigos de seguridad. Minimizar la interrupción del tráfico durante la construcción.',
    history: [],
    assignments: []
  }
];
