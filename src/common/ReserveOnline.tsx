import { ShoppingCartOutlined } from "@ant-design/icons";
import { UserContext } from "../context/UserContext";
import { useContext, FC, useState } from "react";
import { Roles, UserTouristContext } from "../types/auth";
import { Button, message } from "antd";
import { reserveOnline } from "../api/reserves";
import { ReserveOnlineForm } from "../types/reserves";
import ReserveForm from "../pages/reserve/ReserveForm";

export interface ReserveOnlineProps {
  id: string;
  availability: number;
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
  reload,
}) => {
  const { user } = useContext(UserContext);
  const { create } = reserveOnline();

  const userIdentity = (user as UserTouristContext | null)?.userIdentity;
  const [show, setShow] = useState<boolean>(false);

  const reserve = async (form: ReserveOnlineForm) => {
    setLoading(true);

    const response = await create(form);

    if (response.ok) {
      message.success("Reserve created");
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
              Reserve
            </Button>
          </div>

          <ReserveForm
            isOnline={true}
            availability={availability}
            userIdentity={{
              name: userIdentity?.name ?? "",
              nationality: userIdentity?.nationality ?? "",
              identityDocument: userIdentity?.identityDocument ?? "",
            }}
            open={show}
            onOk={async (form) => {
              const response = await reserve({
                id,
                isSingleOffer,
                userIdentities: form.userIdentities,
                creditCard: form.creditCard!,
                userIdentity: {
                  name: form.name,
                  nationality: form.nationality,
                  identityDocument: form.identityDocument,
                },
              });
              if (response.ok) setShow(false);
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
