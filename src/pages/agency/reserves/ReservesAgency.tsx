import { useState } from "react";
import { ReserveOnline, ReserveTicket } from "../../../types/reserves";
import { reserveOnline, reserveTicket } from "../../../api/reserves";
import { Col, Row, Tag, Tooltip, Typography, message } from "antd";
import TableEntities from "../../../common/TableEntities";
import { FilterItem } from "../../../common/FilterSearch";
import { Filter } from "../../../types/odata";
import { city } from "../../../api/services";
import { EyeOutlined } from "@ant-design/icons";
import ShowUsersInReserve from "../../reserve/ShowUsersReserve";
import { odataOptions } from "../../../common/odataOptions";
import { PageQuery } from "../../../types/api";

// catalog searched in the server while typing
const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "country"],
  label: (x) => `${x.name}, ${x.country}`,
});

const ReservesAgency = () => {
  const [loadingTicket, setLoadingTicket] = useState<boolean>(false);
  const [loadingOnline, setLoadingOnline] = useState<boolean>(false);

  const [ticket, setTicket] = useState<number[]>([]);
  const [online, setOnline] = useState<number[]>([]);

  // the number of reserves of every page
  const [ticketTotal, setTicketTotal] = useState<number>(0);
  const [onlineTotal, setOnlineTotal] = useState<number>(0);

  const { get: getTicket } = reserveTicket();
  const { get: getOnline } = reserveOnline();

  const [selected, setSelected] = useState<ReserveTicket | ReserveOnline>();

  const filterTypeReservation: FilterItem = {
    options: [
      { key: "0", value: "0", label: "Single Reservation" },
      { key: "1", value: "1", label: "Set Reservation" },
    ],
    name: "Reservation type",
    key: "typeReservation",
    styles: { width: "160px" },
  };

  const cityFilter: FilterItem = {
    name: "City",
    fetchOptions: cityOptions,
    key: "city",
    styles: { width: "150px" },
  };

  const buildFilter = (filter: Record<string, string>): Filter => {
    const f: Filter[] = [];

    if (filter?.typeReservation === "0") f.push({ quantity: { eq: 1 } });
    if (filter?.typeReservation === "1") f.push({ quantity: { ne: 1 } });

    if (filter?.city) {
      const x = { cityId: { eq: { type: "guid", value: filter.city } } };

      f.push({
        package: {
          or: [
            {
              hotelOffers: {
                any: { hotel: { touristPlace: x } },
              },
            },
            {
              flightOffers: {
                any: {
                  flight: {
                    destinationId: { eq: { type: "guid", value: filter.city } },
                  },
                },
              },
            },
            {
              excursionOffers: {
                any: {
                  excursion: { places: { any: x } },
                },
              },
            },
          ],
        },
      });
    }

    return { and: f };
  };

  const loadTicket = async (
    filter: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: ReserveTicket[], total?: number) => void
  ) => {
    setLoadingTicket(true);

    const filterSearch = { package: { name: { contains: search } } };
    const finalFilter = { and: [filterSearch, buildFilter(filter)] };

    const response = await getTicket({
      ...page,
      select: ["id", "quantity"],
      expand: {
        user: { select: ["name", "email"] },
        userIdentities: {
          select: ["id", "identityDocument", "name", "nationality"],
        },
        payment: {
          select: ["price"],
          expand: {
            userIdentity: {
              select: ["name"],
            },
          },
        },
        package: {
          select: ["name", "isSingleOffer"],
        },
      },
      filter: finalFilter,
    });

    if (response.ok) {
      setDataValue(response.value!, response.total);
      setTicket(response.value!.map((x) => x.payment.price));
      setTicketTotal(response.total ?? response.value!.length);
    } else message.error(response.message);

    setLoadingTicket(false);
  };

  const loadOnline = async (
    filter: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: ReserveOnline[], total?: number) => void
  ) => {
    setLoadingOnline(true);

    const filterSearch = { package: { name: { contains: search } } };
    const finalFilter = { and: [filterSearch, buildFilter(filter)] };

    const response = await getOnline({
      ...page,
      select: ["id", "quantity"],
      expand: {
        user: { select: ["name", "email"] },
        userIdentities: {
          select: ["id", "identityDocument", "name", "nationality"],
        },
        payment: {
          select: ["price", "creditCard"],
        },
        package: {
          select: ["name", "isSingleOffer"],
        },
      },
      filter: finalFilter,
    });

    if (response.ok) {
      setDataValue(response.value!, response.total);
      setOnline(response.value!.map((x) => x.payment.price));
      setOnlineTotal(response.total ?? response.value!.length);
    } else message.error(response.message);

    setLoadingOnline(false);
  };

  const footerTicket = () => (
    <Row gutter={10}>
      <Col>
        <Typography.Title
          level={5}
        >{`Cant: ${ticketTotal}`}</Typography.Title>
      </Col>
      <Col>
        <Typography.Title level={5}>{`Page total: $ ${ticket
          .reduce((acc, current) => acc + current, 0)
          .toFixed(2)}`}</Typography.Title>
      </Col>
    </Row>
  );

  const footerOnline = () => (
    <Row gutter={10}>
      <Col>
        <Typography.Title
          level={5}
        >{`Cant: ${onlineTotal}`}</Typography.Title>
      </Col>
      <Col>
        <Typography.Title level={5}>{`Page total: $ ${online
          .reduce((acc, current) => acc + current, 0)
          .toFixed(2)}`}</Typography.Title>
      </Col>
    </Row>
  );

  return (
    <>
      <div className="m-5">
        <Row className="app-header">
          <Col>
            <Typography>
              <Typography.Title>Reserves</Typography.Title>
            </Typography>
          </Col>
        </Row>
        <Row className="content-center m-10">
          <Col span={24}>
            <TableEntities
              footer={footerTicket}
              filters={[filterTypeReservation, cityFilter]}
              loading={loadingTicket}
              title="Reserves Ticket"
              load={loadTicket}
              columns={[
                {
                  title: "Package",
                  key: "package",
                  render: (v: ReserveTicket) => <>{v.package.name}</>,
                },
                {
                  title: "Price",
                  key: "price",
                  render: (v: ReserveTicket) => (
                    <>{`$ ${v.payment.price.toFixed(2)}`}</>
                  ),
                },
                {
                  title: "Type",
                  key: "type",
                  render: (v: ReserveTicket) => (
                    <>
                      {v.package.isSingleOffer ? (
                        <Tag color="blue">Offer</Tag>
                      ) : (
                        <Tag color="green">Package</Tag>
                      )}
                    </>
                  ),
                },
                {
                  title: "Tourist",
                  key: "tourist",
                  render: (v: ReserveTicket) => (
                    <>{v.payment.userIdentity.name}</>
                  ),
                },
                {
                  title: "User agency",
                  key: "userAgency",
                  render: (v: ReserveTicket) => <>{v.user.name}</>,
                },
                {
                  title: "User agency email",
                  key: "email",
                  render: (v: ReserveTicket) => <>{v.user.email}</>,
                },
                {
                  title: "Cant",
                  key: "quantity",
                  render: (v: ReserveTicket) => <>{v.quantity}</>,
                },
                {
                  title: "Actions",
                  key: "actions",
                  render: (v: ReserveTicket) => (
                    <Tooltip title="Show users">
                      <EyeOutlined onClick={() => setSelected(v)} />
                    </Tooltip>
                  ),
                },
              ]}
            />
          </Col>
        </Row>
        <Row className="content-center m-10">
          <Col span={24}>
            <TableEntities
              footer={footerOnline}
              filters={[filterTypeReservation, cityFilter]}
              loading={loadingOnline}
              title="Reserves Online"
              load={loadOnline}
              columns={[
                {
                  title: "Package",
                  key: "package",
                  render: (v: ReserveOnline) => <>{v.package.name}</>,
                },
                {
                  title: "Price",
                  key: "price",
                  render: (v: ReserveOnline) => (
                    <>{`$ ${v.payment.price.toFixed(2)}`}</>
                  ),
                },
                {
                  title: "Type",
                  key: "type",
                  render: (v: ReserveOnline) => (
                    <>
                      {v.package.isSingleOffer ? (
                        <Tag color="blue">Offer</Tag>
                      ) : (
                        <Tag color="green">Package</Tag>
                      )}
                    </>
                  ),
                },
                {
                  title: "Tourist",
                  key: "tourist",
                  render: (v: ReserveOnline) => <>{v.user.name}</>,
                },
                {
                  title: "Tourist email",
                  key: "email",
                  render: (v: ReserveOnline) => <>{v.user.email}</>,
                },
                {
                  title: "Credit card",
                  key: "creditCard",
                  render: (v: ReserveOnline) => <>{v.payment.creditCard}</>,
                },
                {
                  title: "Cant",
                  key: "quantity",
                  render: (v: ReserveOnline) => <>{v.quantity}</>,
                },
                {
                  title: "Actions",
                  key: "actions",
                  render: (v: ReserveOnline) => (
                    <Tooltip title="Show users">
                      <EyeOutlined onClick={() => setSelected(v)} />
                    </Tooltip>
                  ),
                },
              ]}
            />
          </Col>
        </Row>
      </div>
      {selected && (
        <ShowUsersInReserve
          open={true}
          users={selected.userIdentities}
          onOk={() => setSelected(undefined)}
        />
      )}
    </>
  );
};

export default ReservesAgency;
