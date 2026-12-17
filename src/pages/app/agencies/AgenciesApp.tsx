import { QueryOptions } from "odata-query";
import { apiExport } from "../../../api/fetch";
import { useContext, useRef, useState } from "react";
import { Button, message, Popconfirm, Segmented, Space, Tag, Tooltip, Typography } from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  DollarOutlined,
  EditOutlined,
  EyeOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { adminAgency } from "../../../api/admin";
import { AdminAgency, PayoutAccountStatus, payoutAccountStatuses } from "../../../types/admin";
import { AgencyStatus, agencyStatuses } from "../../../types/agency";
import { PageQuery } from "../../../types/api";
import { Roles } from "../../../types/auth";
import { Filter } from "../../../types/odata";
import { UserContext } from "../../../context/UserContext";
import TableEntities, { TableEntitiesRef } from "../../../common/TableEntities";
import ActiveSwitch from "../../../common/ActiveSwitch";
import AgencyStatusTag from "../../../common/agency/AgencyStatusTag";
import AgencyReview from "./AgencyReview";
import AgencyForm from "./AgencyForm";
import RejectAgencyForm from "./RejectAgencyForm";
import { countryName } from "../../../common/countries";

type StatusTab = AgencyStatus | "All";

const payoutColors: Record<PayoutAccountStatus, string> = {
  None: "default",
  Unverified: "orange",
  Verified: "green",
};

// Every agency of the platform, for the users of the app, the pending ones
// first: reviewing them (approve or reject, from the row or from the review
// sheet), switching them on and off (an
// inactive agency blocks all its users and its offers are no longer sold) and,
// for the admin of the app, editing their whole profile.
const AgenciesApp = () => {
  const { t } = useTranslation("app");
  const { t: tc } = useTranslation();
  const { t: tp } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<StatusTab>("Pending");
  const [reviewing, setReviewing] = useState<AdminAgency>();
  const [editing, setEditing] = useState<AdminAgency>();
  const [rejecting, setRejecting] = useState<AdminAgency>();
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  const isAdmin = user?.role === Roles.AdminApp;

  const approve = async (agency: AdminAgency) => {
    const response = await adminAgency().approve(agency.id);
    if (response.ok) {
      message.success(t("agencies.approved", { name: agency.name }));
      tableRef.current.reload();
    } else message.error(response.message);
  };

  // settles the agency now: its unsettled movements become settlements
  const settle = async (agency: AdminAgency) => {
    const response = await adminAgency().settle(agency.id);
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    const count = response.value?.length ?? 0;
    tableRef.current.reload();
    message.success(
      count > 0
        ? tp("agencies.settled", { name: agency.name, count })
        : tp("agencies.nothingToSettle", { name: agency.name })
    );
  };

  // the admin of the app accepts a payout account whose holder is not the
  // legal name of the agency
  const verify = async (agency: AdminAgency) => {
    const response = await adminAgency().verifyPayoutAccount(agency.id);
    if (response.ok) {
      message.success(tp("agencies.verified", { name: agency.name }));
      tableRef.current.reload();
    } else message.error(response.message);
  };

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<AdminAgency>> => {
    const conditions: Filter[] = [];
    if (status !== "All") conditions.push({ status: { eq: status } });
    if (search)
      conditions.push({
        or: [{ name: { contains: search } }, { legalName: { contains: search } }],
      });
    if (filters.isActive) conditions.push({ isActive: { eq: filters.isActive === "true" } });
    if (filters.payoutAccount) conditions.push({ payoutAccount: { eq: filters.payoutAccount } });
    if (filters.settlementRequested === "true") conditions.push({ settlementRequestedAt: { ne: null } });

    return {
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: AdminAgency[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await adminAgency().get({ ...page, ...query(filters, search) });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("agencies.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <Segmented<StatusTab>
          className="agency-status-tabs"
          value={status}
          onChange={setStatus}
          options={[
            ...agencyStatuses.map((x) => ({ value: x, label: tc(`agencyStatus.${x}`) })),
            { value: "All", label: t("agencies.all") },
          ]}
        />
        {/* a new status starts the table again, on its first page */}
        <TableEntities<AdminAgency>
          exportFile={(filters, search, format, page) =>
            apiExport("AdminAgency", { ...query(filters, search), ...page }, format)}
          key={status}
          ref={tableRef}
          title={t("agencies.title")}
          loading={loading}
          load={load}
          filters={[
            {
              name: t("accounts.state"),
              key: "isActive",
              options: [
                { label: t("accounts.active"), value: "true" },
                { label: t("accounts.inactive"), value: "false" },
              ],
              styles: { width: 140 },
            },
            {
              name: tp("agencies.payoutAccount"),
              key: "payoutAccount",
              options: payoutAccountStatuses.map((x) => ({
                label: tp(`agencies.payoutStatus.${x}`),
                value: x,
              })),
              styles: { width: 170 },
            },
            {
              name: tp("agencies.settlementRequested"),
              key: "settlementRequested",
              options: [{ label: tp("agencies.requestedOnly"), value: "true" }],
              styles: { width: 190 },
            },
          ]}
          columns={[
            { title: t("shared.name"), key: "name", render: (v: AdminAgency) => v.name },
            {
              title: t("agencies.legalName"),
              key: "legalName",
              render: (v: AdminAgency) => v.legalName,
            },
            { title: t("agencies.country"), key: "countryCode", render: (v: AdminAgency) => countryName(v.countryCode) },
            {
              title: t("agencies.status"),
              key: "status",
              render: (v: AdminAgency) => <AgencyStatusTag status={v.status} />,
            },
            {
              title: t("agencies.documents"),
              key: "documentCount",
              render: (v: AdminAgency) => v.documentCount,
            },
            { title: t("agencies.users"), key: "userCount", render: (v: AdminAgency) => v.userCount },
            { title: t("agencies.offers"), key: "offerCount", render: (v: AdminAgency) => v.offerCount },
            {
              title: tp("agencies.payoutAccount"),
              key: "payoutAccount",
              render: (v: AdminAgency) => (
                <Tag color={payoutColors[v.payoutAccount]}>
                  {tp(`agencies.payoutStatus.${v.payoutAccount}`)}
                </Tag>
              ),
            },
            {
              title: tp("agencies.settlementRequested"),
              key: "settlementRequestedAt",
              render: (v: AdminAgency) =>
                v.settlementRequestedAt ? (
                  <Tag color="blue">{dayjs(v.settlementRequestedAt).format("YYYY-MM-DD")}</Tag>
                ) : (
                  "—"
                ),
            },
            {
              title: t("accounts.registered"),
              key: "createdAt",
              render: (v: AdminAgency) => dayjs(v.createdAt).format("YYYY-MM-DD"),
            },
            {
              title: t("accounts.active"),
              key: "isActive",
              render: (v: AdminAgency) => (
                <ActiveSwitch
                  active={v.isActive}
                  label={v.name}
                  onChange={(isActive) => adminAgency().setActive(v.id, isActive)}
                  onChanged={() => tableRef.current.reload()}
                />
              ),
            },
            {
              title: t("accounts.actions"),
              key: "actions",
              fixed: "right",
              render: (v: AdminAgency) => (
                <Space size={2}>
                  {v.status === "Pending" && (
                    <>
                      <Popconfirm
                        title={t("agencies.approveConfirm", { name: v.name })}
                        okText={t("agencies.approve")}
                        onConfirm={() => approve(v)}
                      >
                        <Tooltip title={t("agencies.approve")}>
                          <Button
                            type="text"
                            className="agency-approve"
                            icon={<CheckOutlined />}
                            aria-label={t("agencies.approveAgency", { name: v.name })}
                          />
                        </Tooltip>
                      </Popconfirm>
                      <Tooltip title={t("agencies.reject")}>
                        <Button
                          type="text"
                          danger
                          icon={<CloseOutlined />}
                          aria-label={t("agencies.rejectAgency", { name: v.name })}
                          onClick={() => setRejecting(v)}
                        />
                      </Tooltip>
                    </>
                  )}
                  <Tooltip title={t("agencies.review")}>
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      aria-label={t("agencies.reviewAgency", { name: v.name })}
                      onClick={() => setReviewing(v)}
                    />
                  </Tooltip>
                  {v.status === "Approved" && (
                    <Popconfirm
                      title={tp("agencies.settleConfirm", { name: v.name })}
                      okText={tp("agencies.settle")}
                      onConfirm={() => settle(v)}
                    >
                      <Tooltip title={tp("agencies.settle")}>
                        <Button
                          type="text"
                          icon={<DollarOutlined />}
                          aria-label={tp("agencies.settleAgency", { name: v.name })}
                        />
                      </Tooltip>
                    </Popconfirm>
                  )}
                  {isAdmin && v.payoutAccount === "Unverified" && (
                    <Popconfirm
                      title={tp("agencies.verifyConfirm", { name: v.name })}
                      okText={tp("agencies.verify")}
                      onConfirm={() => verify(v)}
                    >
                      <Tooltip title={tp("agencies.verify")}>
                        <Button
                          type="text"
                          icon={<SafetyCertificateOutlined />}
                          aria-label={tp("agencies.verifyAgency", { name: v.name })}
                        />
                      </Tooltip>
                    </Popconfirm>
                  )}
                  {isAdmin && (
                    <Tooltip title={t("accounts.edit")}>
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        aria-label={t("agencies.editAgency", { name: v.name })}
                        onClick={() => setEditing(v)}
                      />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      <AgencyReview
        agency={reviewing}
        onClose={() => setReviewing(undefined)}
        onReviewed={() => {
          setReviewing(undefined);
          tableRef.current.reload();
        }}
        onReject={() => setRejecting(reviewing)}
      />
      <RejectAgencyForm
        name={rejecting?.name ?? null}
        onCancel={() => setRejecting(undefined)}
        onOk={async (reason) => {
          const response = await adminAgency().reject(rejecting!.id, reason);
          if (response.ok) {
            message.success(t("agencies.rejected", { name: rejecting!.name }));
            setRejecting(undefined);
            setReviewing(undefined);
            tableRef.current.reload();
          }
          return response;
        }}
      />
      {isAdmin && (
        <AgencyForm
          agency={editing}
          onCancel={() => setEditing(undefined)}
          onOk={async (form) => {
            const response = await adminAgency().update(editing!.id, form);
            if (response.ok) {
              message.success(t("agencies.edited"));
              setEditing(undefined);
              tableRef.current.reload();
            }
            return response;
          }}
        />
      )}
    </div>
  );
};

export default AgenciesApp;
