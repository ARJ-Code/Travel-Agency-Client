import { useState } from "react";
import { Button, Tooltip, Typography, message } from "antd";
import { CheckOutlined, FileTextOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { adminAgency } from "../../../api/admin";
import { settlement } from "../../../api/agency";
import { Settlement } from "../../../types/settlements";
import { formatMoney } from "../../../common/format";
import DocumentButton from "../../../common/payments/DocumentButton";
import SettlementsTable from "../../../common/settlements/SettlementsTable";
import MarkPaidForm from "./MarkPaidForm";
import SettlementRequests from "./SettlementRequests";

// The settlements of every agency, for the users of the app: the payouts the
// platform has to transfer (recorded with the reference of the transfer, to
// the payout account of the agency), the charges agencies owe, and the
// receipts.
const SettlementsApp = () => {
  const { t } = useTranslation("payments");
  // the names of the agencies of the page (Agency cannot be expanded)
  const [names, setNames] = useState<Record<string, string>>({});
  const [marking, setMarking] = useState<{ settlement: Settlement; reload: () => void }>();
  // a new key loads the table again (after settling a request)
  const [version, setVersion] = useState(0);

  const lookUp = async (settlements: Settlement[]) => {
    const missing = [...new Set(settlements.map((x) => x.agencyId))].filter((id) => !names[id]);
    if (missing.length === 0) return;
    const response = await adminAgency().get({
      select: ["id", "name"],
      filter: { id: { in: missing.map((value) => ({ type: "guid", value })) } },
    });
    if (response.ok)
      setNames((current) => ({
        ...current,
        ...Object.fromEntries((response.value ?? []).map((x) => [x.id, x.name])),
      }));
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("settlementsApp.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <SettlementRequests onSettled={() => setVersion((v) => v + 1)} />
        <SettlementsTable
          key={version}
          title={t("settlementsApp.title")}
          onLoaded={lookUp}
          columns={[
            {
              title: t("settlementsApp.agency"),
              key: "agencyId",
              render: (v: Settlement) => names[v.agencyId] ?? v.agencyId,
            },
          ]}
          actions={(v, reload) => (
            <>
              {v.status === "PayoutPending" && (
                <Tooltip title={t("settlementsApp.markPaid")}>
                  <Button
                    type="text"
                    icon={<CheckOutlined />}
                    aria-label={t("settlementsApp.markPaidOf", {
                      amount: formatMoney(v.amount, v.currency),
                    })}
                    onClick={() => setMarking({ settlement: v, reload })}
                  />
                </Tooltip>
              )}
              <DocumentButton
                label={t("actions.receipt")}
                icon={<FileTextOutlined />}
                download={() => settlement().receipt(v.id)}
              />
            </>
          )}
        />
      </div>
      <MarkPaidForm
        settlement={marking?.settlement}
        agencyName={marking ? names[marking.settlement.agencyId] : undefined}
        onCancel={() => setMarking(undefined)}
        onOk={async (reference) => {
          const response = await settlement().markPaid(marking!.settlement.id, reference);
          if (response.ok) {
            message.success(t("settlementsApp.marked"));
            marking!.reload();
            setMarking(undefined);
          }
          return response;
        }}
      />
    </div>
  );
};

export default SettlementsApp;
