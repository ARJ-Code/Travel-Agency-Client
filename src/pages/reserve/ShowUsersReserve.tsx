import { Button, Modal, Table, Typography } from "antd";
import { UserIdentity } from "../../types/auth";
import { FC, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { useTranslation } from "react-i18next";
import PrintDocument from "../../common/PrintDocument";
import { countryName } from "../../common/countries";

export interface ShowUsersInReserveProps {
  users: UserIdentity[];
  open: boolean;
  onOk: () => void;
}

const ShowUsersInReserve: FC<ShowUsersInReserveProps> = ({
  open,
  users,
  onOk,
}) => {
  const { t } = useTranslation("reserve");
  const componentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef: componentRef });
  return (
    <Modal
      open={open}
      title={<Typography.Title level={3}>{t("showUsers.title")}</Typography.Title>}
      onOk={onOk}
      width={600}
      onCancel={onOk}
      cancelButtonProps={{ style: { display: "none" } }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="primary" onClick={() => print()}>
          {t("showUsers.print")}
        </Button>
      </div>
      <div className="m-5">
        <div ref={componentRef}>
          <PrintDocument
            node={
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
            }
            title={t("showUsers.title")}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ShowUsersInReserve;
