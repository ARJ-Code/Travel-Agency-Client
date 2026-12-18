import { Button, message, Space, Tag, Tooltip, Typography } from "antd";
import { useState, useRef, useContext } from "react";
import { EyeOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import {
  availablePackageFilter,
  getPackageAvailability,
  packageDates,
} from "../../common/packages/functions";
import { packageOffer } from "../../api/offers";
import { formatMoney } from "../../common/format";
import TableEntities, { TableEntitiesRef } from "../../common/TableEntities";
import { UserContext } from "../../context/UserContext";
import { UserAgencyContext } from "../../types/auth";
import { Package } from "../../types/packages";
import { Offer } from "../../types/offers";
import { Filter } from "../../types/odata";
import { PageQuery } from "../../types/api";
import { apiExport } from "../../api/fetch";
import { QueryOptions } from "odata-query";
import ShowPackage from "../show/offers/ShowPackage";
import ReserveForm, { ReserveData } from "../reserve/ReserveForm";
import { reserveTicket } from "../../api/reserves";
import { offerDateLabels, onSaleFilter } from "../../common/offers/functions";
import { useAgencyApproval } from "../../common/agency/approval";

// the three kinds of offers of a package, and the color of their tags
const offerKinds = [
  { key: "hotelOffers", color: "blue" },
  { key: "flightOffers", color: "green" },
  { key: "excursionOffers", color: "gold" },
] as const;

const offerFields = {
  select: [
    "id",
    "name",
    "description",
    "availability",
    "reserved",
    "price",
    "currency",
    "type",
    "startDate",
    "endDate",
    "saleUntil",
  ],
  expand: { image: { select: ["id", "name", "url"] } },
};


// The agency sells tickets for its packages and offers that have places and
// have not started.
const TicketAgency = () => {
  const { t } = useTranslation("agency");
  const { get } = packageOffer();
  const { create } = reserveTicket();
  const { user } = useContext(UserContext);
  const { blockedReason } = useAgencyApproval();

  const [loading, setLoading] = useState<boolean>(false);
  const [showing, setShowing] = useState<Package>();
  const [reserving, setReserving] = useState<Package>();

  const tableRef = useRef<TableEntitiesRef>({
    reload: () => {},
    reset: () => {},
  });

  // the packages of the agency on sale whose name contains the search: the
  // query of the table and of its export
  const query = (search: string) => {
    const agencyId = (user as UserAgencyContext).agencyId;
    // every offer of the package is of this agency and has not started
    const ownUpcoming: Filter[] = offerKinds.map(({ key }) => ({
      [key]: {
        all: {
          and: [{ agencyId: { eq: { type: "guid", value: agencyId } } }, onSaleFilter()],
        },
      },
    }));

    return {
      select: ["id", "description", "name", "discount", "price", "currency", "isSingleOffer"],
      expand: Object.fromEntries(offerKinds.map(({ key }) => [key, offerFields])),
      filter: {
        and: [{ Name: { contains: search } }, availablePackageFilter, ...ownUpcoming],
      },
    } as Partial<QueryOptions<Package>>;
  };

  const load = async (
    _: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: Package[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await get({ ...page, ...query(search) });

    if (response.ok) setDataValue(response.value || [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  // the first person of the ticket pays it
  const sell = async (pack: Package, form: ReserveData) => {
    const response = await create({
      id: pack.id,
      isSingleOffer: false,
      userIdentities: form.userIdentities,
      userIdentity: form.userIdentities[0],
      travelDate: form.travelDate?.toISOString(),
    });

    if (response.ok) {
      message.success(t("ticket.sold"));
      setReserving(undefined);
      tableRef.current.reload();
    }
    return response;
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("ticket.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <TableEntities
          ref={tableRef}
          title={t("ticket.table")}
          loading={loading}
          load={load}
          exportFile={(_, search, format, page) =>
            apiExport("Package", { ...query(search), ...page }, format)
          }
          columns={[
            { title: t("ticket.name"), key: "name", render: (v: Package) => v.name },
            {
              title: t("ticket.type"),
              key: "type",
              render: (v: Package) =>
                v.isSingleOffer ? (
                  <Tag color="blue">{t("ticket.offer")}</Tag>
                ) : (
                  <Tag color="green">{t("ticket.package")}</Tag>
                ),
            },
            {
              title: t("ticket.includes"),
              key: "offers",
              render: (v: Package) => (
                <Space size={[0, 4]} wrap>
                  {offerKinds.flatMap(({ key, color }) =>
                    (v[key] as Offer[]).map((o) => (
                      <Tag key={o.id} color={color}>
                        {o.name}
                      </Tag>
                    ))
                  )}
                </Space>
              ),
            },
            {
              title: t("ticket.dates"),
              key: "dates",
              render: (v: Package) => {
                const dates = offerDateLabels(packageDates(v), "DD/MM/YYYY");
                return packageDates(v).startDate ? t("ticket.dateRange", { start: dates.start, end: dates.end }) : dates.end;
              },
            },
            {
              title: t("ticket.places"),
              key: "availability",
              render: (v: Package) => getPackageAvailability(v),
            },
            {
              title: t("ticket.discount"),
              key: "discount",
              render: (v: Package) => `${v.discount} %`,
            },
            {
              title: t("ticket.price"),
              key: "price",
              render: (v: Package) => formatMoney(v.price, v.currency),
            },
            {
              title: t("ticket.actions"),
              key: "actions",
              fixed: "right",
              render: (v: Package) => (
                <Space size={2}>
                  <Tooltip title={t("ticket.show")}>
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      aria-label={t("ticket.showPackage")}
                      onClick={() => setShowing(v)}
                    />
                  </Tooltip>
                  <Tooltip title={blockedReason ?? t("ticket.sell")}>
                    <Button
                      type="text"
                      icon={<ShoppingCartOutlined />}
                      disabled={!!blockedReason}
                      aria-label={t("ticket.sell")}
                      onClick={() => setReserving(v)}
                    />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
      </div>

      {showing && (
        <ShowPackage
          open={true}
          onOk={() => setShowing(undefined)}
          packageOffer={showing}
        />
      )}
      {reserving && (
        <ReserveForm
          availability={getPackageAvailability(reserving)}
          dates={packageDates(reserving)}
          open={true}
          onOk={(form) => sell(reserving, form)}
          onCancel={() => setReserving(undefined)}
        />
      )}
    </div>
  );
};

export default TicketAgency;
