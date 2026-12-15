import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  serverTimestamp,
  onSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import type { ClientProfile } from "@/shared/schemas/ecommerce-schemas";
import { IS_DEMO } from "@/shared/config/demo";
import { DEMO_CLIENTS } from "@/shared/demo/demoClients";

/** Modo demo: clientes ficticios, sin Firestore. */
const subscribeToDemoClients = (onData: (clients: ClientProfile[]) => void): Unsubscribe => {
  queueMicrotask(() => onData(DEMO_CLIENTS));
  return () => undefined;
};

const CLIENTS_COLLECTION = "clientes";

/** Obtiene el perfil de cliente por uid (o undefined-like snapshot). */
export const getClientProfile = async (uid: string): Promise<ClientProfile | null> => {
  const snap = await getDoc(doc(db, CLIENTS_COLLECTION, uid));
  return snap.exists() ? (snap.data() as ClientProfile) : null;
};

/** Crea/reemplaza el perfil de cliente con id = uid. */
export const setClientProfile = (uid: string, profile: ClientProfile): Promise<void> =>
  setDoc(doc(db, CLIENTS_COLLECTION, uid), profile);

/** Suscripción en tiempo real a la colección de clientes. */
export const subscribeToClients = (
  onData: (clients: ClientProfile[]) => void,
  onError: (error: unknown) => void
): Unsubscribe =>
  IS_DEMO
    ? subscribeToDemoClients(onData)
    : onSnapshot(
    query(collection(db, CLIENTS_COLLECTION)),
    (snapshot) => {
      onData(
        snapshot.docs.map((docSnap) => ({
          userId: docSnap.id,
          ...docSnap.data(),
        })) as ClientProfile[]
      );
    },
    onError
  );

/** Campos que el admin puede editar de un cliente. */
export type ClientEditableFields = Pick<
  ClientProfile,
  "fullName" | "dniRuc" | "contactName" | "phone" | "email" | "address" | "district" | "notes"
>;

/** Actualiza los datos de un cliente desde el panel. */
export const updateClient = (id: string, data: ClientEditableFields): Promise<void> =>
  updateDoc(doc(db, CLIENTS_COLLECTION, id), { ...data, updatedAt: serverTimestamp() });

/** Activa o desactiva un cliente. A un cliente inactivo no se le puede cotizar. */
export const setClientActive = (id: string, isActive: boolean): Promise<void> =>
  updateDoc(doc(db, CLIENTS_COLLECTION, id), { isActive, updatedAt: serverTimestamp() });

/** Agrega un cliente nuevo y devuelve el registro creado. */
export const addClient = async (
  data: Omit<ClientProfile, "userId" | "createdAt">
): Promise<ClientProfile> => {
  const clientData = { ...data, createdAt: serverTimestamp() };
  const docRef = await addDoc(collection(db, CLIENTS_COLLECTION), clientData);
  return { userId: docRef.id, ...clientData } as ClientProfile;
};
