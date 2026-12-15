import { useState } from "react";
import { Button, message, Space, Tag, Tooltip, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import { TeamOutlined } from "@ant-design/icons";
import { QueryOptions } from "odata-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import TableEntities from "../../common/TableEntities";
import { FilterItem } from "../../common/FilterSearch";
import { odataOptions } from "../../common/odataOptions";
import { city } from "../../api/services";
import { ApiResponse, PageQuery } from "../../types/api";
import { Filter } from "../../types/odata";
import { Payment, Reserve } from "../../types/reserves";
import ShowUsersInReserve from "./ShowUsersReserve";
import { formatTotals, formatMoney } from "../../common/format";

type ReserveWithPayment = Reserve & { payment: Payment };

const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "country"],
  label: (x) => `${x.name}, ${x.country}`,
});

// a reserve of one person or of a group, and the reserves of a package with
// an offer in the city: a hotel there, a flight to it or an excursion
// through it
const buildFilter = (filter: Record<string, string>): Filter[] => {
  const f: Filter[] = [];

  if (filter?.typeReservation === "0") f.push({ quantity: { eq: 1 } });
  if (filter?.typeReservation === "1") f.push({ quantity: { ne: 1 } });

  if (filter?.city) {
    const id = { type: "guid", value: filter.city };
    const inCity = { cityId: { eq: id } };

    f.push({
      package: {
        or: [
          { hotelOffers: { any: { hotel: { touristPlace: inCity } } } },
          { flightOffers: { any: { flight: { destinationId: { eq: id } } } } },
          { excursionOffers: { any: { excursion: { places: { any: inCity } } } } },
        ],
      },
    });
  }

  return f;
};

export interface ReservesTableProps<R extends ReserveWithPayment> {
  title: string;
  get: (query: Partial<QueryOptions<R>>) => Promise<ApiResponse<R[]>>;
  // what to bring besides the reserve: payment, people, package, user...
  expand: QueryOptions<R>["expand"];
  // the columns of this kind of reserve, between the type and the people
  columns: ColumnsType<R>;
  withCityFilter?: boolean;
}

// The reserves of a table: a page of them with their package, price and
// people, filtered by type and city, and the number of reserves and the money
// of the page at the bottom (the API gives the count of every page, not the
// sum).
function ReservesTable<R extends ReserveWithPayment>({
  title,
  get,
  expand,
  columns,
  withCityFilter = true,
}: ReservesTableProps<R>) {
  const { t } = useTranslation("reserve");
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<R>();

  const load = async (
    filter: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: R[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await get({
      ...page,
      select: ["id", "quantity", "travelDate"] as QueryOptions<R>["select"],
      expand,
      filter: {
        and: [{ package: { name: { contains: search } } }, ...buildFilter(filter)],
      },
    });

    if (response.ok) {
      const reserves = response.value ?? [];
      setDataValue(reserves, response.total);
      setPayments(reserves.map((x) => x.payment));
      setTotal(response.total ?? reserves.length);
    } else message.error(response.message);
    setLoading(false);
  };

  const typeFilter: FilterItem = {
    options: [
      { key: "0", value: "0", label: t("reservesTable.onePerson") },
      { key: "1", value: "1", label: t("reservesTable.group") },
    ],
    name: t("reservesTable.reservationType"),
    key: "typeReservation",
    styles: { width: "160px" },
  };

  const cityFilter: FilterItem = {
    name: t("reservesTable.city"),
    fetchOptions: cityOptions,
    key: "city",
    styles: { width: "180px" },
  };

  const footer = () => (
    <Space size="large">
      <Typography.Text strong>{t("reservesTable.count", { count: total })}</Typography.Text>
      <Typography.Text strong>
        {t("reservesTable.thisPage", { total: formatTotals(payments) })}
      </Typography.Text>
    </Space>
  );

  return (
    <>
      <TableEntities
        title={title}
        loading={loading}
        load={load}
        footer={footer}
        filters={withCityFilter ? [typeFilter, cityFilter] : [typeFilter]}
        columns={[
          { title: t("reservesTable.package"), key: "package", render: (v: R) => v.package.name },
          {
            title: t("reservesTable.price"),
            key: "price",
            render: (v: R) => formatMoney(v.payment.price, v.payment.currency),
          },
          {
            title: t("reservesTable.type"),
            key: "type",
            render: (v: R) =>
              v.package.isSingleOffer ? (
                <Tag color="blue">{t("reservesTable.offerTag")}</Tag>
              ) : (
                <Tag color="green">{t("reservesTable.packageTag")}</Tag>
              ),
          },
          ...columns,
          {
            title: t("reservesTable.travelDate"),
            key: "travelDate",
            render: (v: R) =>
              v.travelDate ? dayjs(v.travelDate).format("DD MMM YYYY") : t("reservesTable.packageDates"),
          },
          { title: t("reservesTable.people"), key: "quantity", render: (v: R) => v.quantity },
          {
            title: t("reservesTable.actions"),
            key: "actions",
            render: (v: R) => (
              <Tooltip title={t("reservesTable.showPeople")}>
                <Button
                  type="text"
                  icon={<TeamOutlined />}
                  aria-label={t("reservesTable.showPeople")}
                  onClick={() => setSelected(v)}
                />
              </Tooltip>
            ),
          },
        ]}
      />
      {selected && (
        <ShowUsersInReserve
          open={true}
          users={selected.userIdentities}
          onOk={() => setSelected(undefined)}
        />
      )}
    </>
  );
}

export default ReservesTable;
