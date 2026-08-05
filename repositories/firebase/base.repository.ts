import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  DocumentData,
} from 'firebase/firestore';
import { IBaseRepository, FindAllOptions, PaginatedResult } from '../base.repository';

export class FirestoreBaseRepository<T extends { id: string }, CreateDTO, UpdateDTO>
  implements IBaseRepository<T, CreateDTO, UpdateDTO>
{
  constructor(protected collectionName: string, protected idPrefix: string) {}

  protected getCollectionRef() {
    return collection(db, this.collectionName);
  }

  protected getDocRef(id: string) {
    return doc(db, this.collectionName, id);
  }

  async getAllRaw(): Promise<T[]> {
    const querySnapshot = await getDocs(this.getCollectionRef());
    const items: T[] = [];
    querySnapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as T);
    });
    return items;
  }

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<T>> {
    let items = await this.getAllRaw();

    // Default sorting by createdAt desc if available
    items.sort((a: any, b: any) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    // Custom sorting
    if (options.sortBy) {
      const field = options.sortBy;
      const order = options.sortOrder || 'asc';
      items.sort((a: any, b: any) => {
        let valA = a[field];
        let valB = b[field];
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        if (valA < valB) return order === 'asc' ? -1 : 1;
        if (valA > valB) return order === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      items: paginatedItems,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findById(id: string): Promise<T | null> {
    const docSnap = await getDoc(this.getDocRef(id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as unknown as T;
    }
    return null;
  }

  async create(data: CreateDTO): Promise<T> {
    const customId = `${this.idPrefix}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newDoc = {
      ...(data as any),
      id: customId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, this.collectionName, customId), newDoc);
    return newDoc as unknown as T;
  }

  async update(id: string, data: UpdateDTO): Promise<T | null> {
    const docRef = this.getDocRef(id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const updateData = {
      ...(data as any),
      updatedAt: new Date().toISOString(),
    };

    // Remove undefined properties to avoid Firebase errors
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    await updateDoc(docRef, updateData);
    const updatedSnap = await getDoc(docRef);
    return { id: id, ...updatedSnap.data() } as unknown as T;
  }

  async delete(id: string): Promise<boolean> {
    const docRef = this.getDocRef(id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return false;
    await deleteDoc(docRef);
    return true;
  }
}
