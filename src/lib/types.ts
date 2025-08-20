export interface Material {
  id: string;
  name: string;
  description: string;
  quantityRequired: number;
  quantityPurchased: number;
}

export interface Purchase {
  id: string;
  materialId: string;
  materialName: string;
  quantity: number;
  price: number;
  purchaseDate: string;
}

export interface Tool {
  id: string;
  name: string;
  type: 'Eléctrica' | 'Manual';
  serialNumber?: string;
  photoUrl?: string;
  quantity: number;
}

export interface Assignment {
  id: string;
  itemId: string; // Material or Tool ID
  staffId: string;
  quantity: number;
  assignmentDate: string;
  type: 'material' | 'tool';
}

export interface HistoryEvent {
  id: string;
  timestamp: string;
  type: 'Adición de Material' | 'Adición de Herramienta' | 'Eliminación de Material' | 'Eliminación de Herramienta' | 'Registro de Compra' | 'Asignación de Personal' | 'Importación Masiva' | 'Asignación de Material' | 'Asignación de Herramienta';
  details: string;
  justification: string;
}

export interface Project {
  id: string;
  name: string;
  status: 'En Curso' | 'Retrasado' | 'Completado';
  materials: Material[];
  purchases: Purchase[];
  tools: Tool[];
  timeline: string;
  goals: string;
  assignedStaffIds: string[];
  history: HistoryEvent[];
  assignments: Assignment[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  email: string;
  phone: string;
  assignedProjects: number;
  bio: string;
}
