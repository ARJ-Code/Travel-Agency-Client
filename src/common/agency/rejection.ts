// The 403 of the login of a user of a rejected agency: "The agency was
// rejected: {reason}" ("La agencia fue rechazada: {reason}" in Spanish). The
// API tells it apart from a pending or disabled agency only by its detail.
export const isAgencyRejection = (detail?: string) =>
  !!detail && /\b(rejected|rechazad[ao])\b/i.test(detail);
