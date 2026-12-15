export interface Owner {
    id: number;
    name: string;
  }
  
  interface IImage {
    id: number;
    url: string;
  }
  
  export interface Todo {
    id: number;
    name: string;
    description: string;
    isCompleted: boolean;
    priority: "high" | "medium" | "low" | null;
    dueDate: string | null;
    createdAt: string;
    updatedAt: string;
    userId: number | null;
    owner: Owner | null;
    images: IImage[];
  }
  