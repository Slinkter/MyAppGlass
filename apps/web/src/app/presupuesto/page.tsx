import { redirect } from "next/navigation";

/**
 * El cotizador ya no es una página aparte: el flujo vive dentro del editor de presupuestos del
 * admin ("Agregar ventana Nova con medidas"). Esta ruta solo reenvía.
 */
export default function PresupuestoPage() {
  redirect("/admin/presupuestos/editor");
}
