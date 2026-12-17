// Asigna o retira el custom claim role=admin. Es la única vía para dar acceso al panel /admin.
import { HttpsError } from "firebase-functions/v2/https";
import { setAdminRoleInputSchema } from "@gya/shared/schemas/presupuesto-schema";
import { validarEntrada } from "../guards/requireAdmin";

/**
 * Crea un adaptador mínimo para reflejar el rol informativo en `users/{uid}`.
 * @param {object} db Firestore (Admin SDK)
 * @return {{ setRoleMirror: Function }}
 */
function createUserRoleMirror(db) {
  return {
    setRoleMirror(uid, data) {
      return db.collection("users").doc(uid).set(data, { merge: true });
    },
  };
}

/**
 * Factory del servicio de administración de rol con dependencias inyectadas.
 * @param {{ auth: object, db?: object, userRepo?: { setRoleMirror: Function } }} deps
 * @return {{ setAdminRole: Function }}
 */
function createAdminRoleService({ auth, db, userRepo = createUserRoleMirror(db) }) {
  /**
   * @param {unknown} entrada `{ email, admin }`
   * @param {{ uid: string }} actor administrador que hace el cambio
   * @param {Date} [ahora]
   * @return {Promise<{ uid: string, role: "admin" | "cliente" }>}
   */
  async function setAdminRole(entrada, actor, ahora = new Date()) {
    const datos = validarEntrada(setAdminRoleInputSchema, entrada);

    let usuario;
    try {
      usuario = await auth.getUserByEmail(datos.email);
    } catch (error) {
      if (error && error.code === "auth/user-not-found") {
        throw new HttpsError("not-found", "No hay una cuenta registrada con ese correo.");
      }
      throw error;
    }

    if (!datos.admin && usuario.uid === actor.uid) {
      throw new HttpsError(
        "failed-precondition",
        "No puede quitarse el rol de administrador a usted mismo.",
      );
    }

    const claims = { ...(usuario.customClaims || {}) };
    if (datos.admin) claims.role = "admin";
    else delete claims.role;
    await auth.setCustomUserClaims(usuario.uid, claims);

    // Espejo informativo: las reglas y el panel solo miran el claim.
    const role = datos.admin ? "admin" : "cliente";
    await userRepo.setRoleMirror(usuario.uid, {
      uid: usuario.uid,
      email: usuario.email || datos.email,
      role,
      updatedAt: ahora,
    });
    return { uid: usuario.uid, role };
  }

  return { setAdminRole };
}

/**
 * @param {{ auth: object, db?: object, userRepo?: { setRoleMirror: Function } }} deps `admin.auth()` y `admin.firestore()`
 * @param {unknown} entrada `{ email, admin }`
 * @param {{ uid: string }} actor administrador que hace el cambio
 * @param {Date} [ahora]
 * @return {Promise<{ uid: string, role: "admin" | "cliente" }>}
 */
async function setAdminRole(deps, entrada, actor, ahora = new Date()) {
  return createAdminRoleService(deps).setAdminRole(entrada, actor, ahora);
}

export { createAdminRoleService, setAdminRole };
