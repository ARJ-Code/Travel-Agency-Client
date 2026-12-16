import { agency } from "../../api/agency";
import { paymentSettings } from "../../api/payments";
import { CancellationTier } from "../../types/payments";

export interface PolicyOf {
  tiers: CancellationTier[];
  // the platform's, because the agency has none of its own
  isDefault: boolean;
}

// the cancellation policy of each agency (by id), or the platform's for the
// ones without their own; the platform's is asked once
export const policiesOf = async (agencyIds: (string | undefined)[]) => {
  const ids = [...new Set(agencyIds)];
  const own = await Promise.all(ids.map((id) => (id ? agency().getPublic(id) : undefined)));
  const tiersOf = ids.map((_, i) => (own[i]?.ok ? own[i]?.value?.cancellationPolicy : undefined));

  let platform: PolicyOf | undefined;
  if (tiersOf.some((x) => !x)) {
    const response = await paymentSettings().cancellationPolicy();
    if (response.ok) platform = { tiers: response.value ?? [], isDefault: true };
  }

  const result: Record<string, PolicyOf | undefined> = {};
  ids.forEach((id, i) => {
    const tiers = tiersOf[i];
    result[id ?? ""] = tiers ? { tiers, isDefault: false } : platform;
  });
  return result;
};
