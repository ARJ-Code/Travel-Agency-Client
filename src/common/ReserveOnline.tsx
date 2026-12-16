import { ShoppingCartOutlined } from "@ant-design/icons";
import { UserContext } from "../context/UserContext";
import { useContext, FC, useState } from "react";
import { Roles, UserTouristContext } from "../types/auth";
import { Button, message } from "antd";
import { reserveOnline } from "../api/reserves";
import { ReserveOnlineForm } from "../types/reserves";
import { CancellationTier, ReserveResult, SavedPaymentMethod } from "../types/payments";
import ReserveForm, { NEW_PAYMENT_METHOD } from "../pages/reserve/ReserveForm";
import { OfferDates } from "./offers/functions";
import { odataOptions } from "./odataOptions";
import { paymentMethods, traveler } from "../api/tourist";
import { agency } from "../api/agency";
import { paymentSettings } from "../api/payments";
import { useTranslation } from "react-i18next";
import PaymentModal from "./payments/PaymentModal";

export interface ReserveOnlineProps {
  id: string;
  // the agency of the offer or package, for its cancellation policy
  agencyId?: string;
  availability: number;
  // without fixed dates, the tourist chooses the date of the trip
  dates: OfferDates;
  isSingleOffer: boolean;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  reload: () => void;
}

// the cancellation policy of the agency, or the platform's when it has none
const policyOf = async (agencyId?: string) => {
  const own = agencyId ? await agency().getPublic(agencyId) : undefined;
  const tiers = own?.ok ? own.value?.cancellationPolicy : undefined;
  if (tiers) return { tiers, isDefault: false };
  const platform = await paymentSettings().cancellationPolicy();
  return platform.ok ? { tiers: platform.value ?? [], isDefault: true } : undefined;
};

// A tourist reserves an offer or package: the reserve form, then the payment
// with Stripe (the reserve holds its places until it expires), or nothing more
// when a saved method pays it at once.
const ReserveOnline: FC<ReserveOnlineProps> = ({
  loading,
  setLoading,
  isSingleOffer,
  id,
  agencyId,
  availability,
  dates,
  reload,
}) => {
  const { t } = useTranslation();
  const { t: tp } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const { create, confirm } = reserveOnline();

  const userIdentity = (user as UserTouristContext | null)?.userIdentity;
  const [show, setShow] = useState<boolean>(false);
  const [methods, setMethods] = useState<SavedPaymentMethod[]>([]);
  const [policy, setPolicy] = useState<{ tiers: CancellationTier[]; isDefault: boolean }>();
  // the reserve waiting for its payment
  const [paying, setPaying] = useState<ReserveResult>();

  const open = async () => {
    setLoading(true);
    const [saved, agencyPolicy] = await Promise.all([paymentMethods().get(), policyOf(agencyId)]);
    setMethods(saved.ok ? (saved.value ?? []) : []);
    setPolicy(agencyPolicy);
    setLoading(false);
    setShow(true);
  };

  const reserve = async (form: ReserveOnlineForm) => {
    setLoading(true);
    const response = await create(form);
    setLoading(false);

    if (response.ok && response.value) {
      if (response.value.status === "Confirmed") {
        message.success(t("reserveOnline.created"));
        reload();
      } else setPaying(response.value);
    }
    return response;
  };

  return (
    <>
      {user?.role === Roles.Tourist && (
        <>
          <div className="center-content mt-5">
            <Button
              type="primary"
              icon={<ShoppingCartOutlined />}
              onClick={open}
              disabled={loading || availability <= 0}
            >
              {t("reserveOnline.reserve")}
            </Button>
          </div>

          <ReserveForm
            isOnline={true}
            availability={availability}
            dates={dates}
            userIdentity={{
              name: userIdentity?.name ?? "",
              nationality: userIdentity?.nationality ?? "",
              identityDocument: userIdentity?.identityDocument ?? "",
            }}
            travelers={odataOptions(traveler().get, {
              label: (v) => `${v.name} · ${v.identityDocument}`,
              select: ["id", "name", "identityDocument"],
            })}
            paymentMethods={methods}
            policy={policy}
            open={show}
            onOk={async (form) => {
              const saved =
                form.paymentMethodId && form.paymentMethodId !== NEW_PAYMENT_METHOD
                  ? form.paymentMethodId
                  : undefined;
              const response = await reserve({
                id,
                isSingleOffer,
                userIdentities: form.userIdentities,
                travelerIds: form.travelerIds,
                paymentMethodId: saved,
                savePaymentMethod: !saved && form.savePaymentMethod,
                travelDate: form.travelDate?.toISOString(),
                userIdentity: {
                  name: form.name,
                  nationality: form.nationality,
                  identityDocument: form.identityDocument,
                },
              });
              if (response.ok) {
                setShow(false);
                // the ones already saved answer 409: nothing to do
                if (form.saveTravelers)
                  await Promise.all(form.newPeople.map((person) => traveler().create(person)));
              }
              return response;
            }}
            onCancel={() => setShow(false)}
          />

          <PaymentModal
            clientSecret={paying?.clientSecret}
            title={tp("reserve.title")}
            amount={paying?.amount ?? 0}
            currency={paying?.currency ?? "USD"}
            expiresAt={paying?.expiresAt}
            description={tp("reserve.description")}
            onPaid={() => confirm(paying!.id)}
            onSuccess={() => {
              setPaying(undefined);
              message.success(tp("reserve.paid"));
              reload();
            }}
            onCancel={() => {
              setPaying(undefined);
              message.info(tp("reserve.payLater"));
              reload();
            }}
          />
        </>
      )}
    </>
  );
};

export default ReserveOnline;
