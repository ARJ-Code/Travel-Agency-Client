import { ShoppingCartOutlined } from "@ant-design/icons";
import { UserContext } from "../context/UserContext";
import { useContext, FC, useState } from "react";
import { Roles, UserTouristContext } from "../types/auth";
import { Button, message } from "antd";
import { reserveOnline } from "../api/reserves";
import { ReserveOnlineForm } from "../types/reserves";
import ReserveForm from "../pages/reserve/ReserveForm";
import { OfferDates } from "./offers/functions";
import { odataOptions } from "./odataOptions";
import { traveler } from "../api/tourist";
import { useTranslation } from "react-i18next";

export interface ReserveOnlineProps {
  id: string;
  availability: number;
  // without fixed dates, the tourist chooses the date of the trip
  dates: OfferDates;
  isSingleOffer: boolean;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  reload: () => void;
}

const ReserveOnline: FC<ReserveOnlineProps> = ({
  loading,
  setLoading,
  isSingleOffer,
  id,
  availability,
  dates,
  reload,
}) => {
  const { t } = useTranslation();
  const { user } = useContext(UserContext);
  const { create } = reserveOnline();

  const userIdentity = (user as UserTouristContext | null)?.userIdentity;
  const [show, setShow] = useState<boolean>(false);

  const reserve = async (form: ReserveOnlineForm) => {
    setLoading(true);

    const response = await create(form);

    if (response.ok) {
      message.success(t("reserveOnline.created"));
      reload();
    }

    setLoading(false);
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
              onClick={() => setShow(true)}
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
            open={show}
            onOk={async (form) => {
              const response = await reserve({
                id,
                isSingleOffer,
                userIdentities: form.userIdentities,
                travelerIds: form.travelerIds,
                creditCard: form.creditCard!,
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
        </>
      )}
    </>
  );
};

export default ReserveOnline;
