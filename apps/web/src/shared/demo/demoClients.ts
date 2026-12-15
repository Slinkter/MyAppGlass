/**
 * @file demoClients.ts
 * @description Clientes ficticios del modo demo. Nombres, DNI, RUC y teléfonos son inventados
 * (no corresponden a personas reales).
 */
import type { ClientProfile } from "@/shared/schemas/ecommerce-schemas";

export const DEMO_CLIENTS: ClientProfile[] = [
  { userId: "demo-cli-1", email: "cliente.uno@ejemplo.test", role: "cliente", fullName: "Familia Ejemplo Uno", dniRuc: "00000001", phone: "900000001", address: "Calle Ficticia 101", district: "La Molina", contactName: "Contacto Uno", isActive: true },
  { userId: "demo-cli-2", email: "cliente.dos@ejemplo.test", role: "cliente", fullName: "Constructora Ejemplo Dos S.A.C.", dniRuc: "20000000002", phone: "900000002", address: "Av. Ficticia 202", district: "Surco", contactName: "Contacto Dos", isActive: true },
  { userId: "demo-cli-3", email: "cliente.tres@ejemplo.test", role: "cliente", fullName: "Inmobiliaria Ejemplo Tres S.A.C.", dniRuc: "20000000003", phone: "900000003", address: "Jr. Ficticio 303", district: "San Borja", contactName: "Contacto Tres", isActive: true },
  { userId: "demo-cli-4", email: "cliente.cuatro@ejemplo.test", role: "cliente", fullName: "Familia Ejemplo Cuatro", dniRuc: "00000004", phone: "900000004", address: "Pasaje Ficticio 404", district: "Miraflores", isActive: true },
];
