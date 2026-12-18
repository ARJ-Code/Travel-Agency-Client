import { Modal, Table, Typography } from "antd";
import { UserIdentity } from "../../types/auth";
import { FC } from "react";
import { useTranslation } from "react-i18next";
import { countryName } from "../../common/countries";
import ExportButton from "../../common/ExportButton";
import { apiDownload, exportEndpoint } from "../../api/fetch";

export interface ShowUsersInReserveProps {
  users: UserIdentity[];
  open: boolean;
  onOk: () => void;
  // the reserve and its resource (ReserveTicket or ReserveTourist): with them,
  // the people are exported as CSV or Excel by the API
  reserveId?: string;
  resource?: string;
}

const ShowUsersInReserve: FC<ShowUsersInReserveProps> = ({
  open,
  users,
  onOk,
  reserveId,
  resource,
}) => {
  const { t } = useTranslation("reserve");
  return (
    <Modal
      open={open}
      title={<Typography.Title level={3}>{t("showUsers.title")}</Typography.Title>}
      onOk={onOk}
      width={600}
      onCancel={onOk}
      cancelButtonProps={{ style: { display: "none" } }}
    >
      {reserveId && resource && (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <ExportButton
            onExport={(format) =>
              apiDownload(
                exportEndpoint(`${resource}/${reserveId}/people`, "", format),
                `reserve-people.${format}`
              )
            }
          />
        </div>
      )}
      <div className="m-5">
        <Table
          pagination={false}
          rowKey="id"
          scroll={{ x: "max-content" }}
          dataSource={users}
          columns={[
            {
              title: t("showUsers.name"),
              key: "name",
              render: (v: UserIdentity) => <>{v.name}</>,
            },
            {
              title: t("showUsers.identityDocument"),
              key: "identityDocument",
              render: (v: UserIdentity) => <>{v.identityDocument}</>,
            },
            {
              title: t("showUsers.nationality"),
              key: "nationalityCode",
              render: (v: UserIdentity) => <>{countryName(v.nationalityCode)}</>,
            },
          ]}
        />
      </div>
    </Modal>
  );
};

export default ShowUsersInReserve;
