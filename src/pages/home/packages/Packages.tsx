import { Col, Row, Tooltip, message } from "antd";
import ShowEntities from "../../../common/ShowEntities";
import { useEffect, useState } from "react";
import {
  ExcursionOfferType,
  FlightOfferType,
  HotelOfferType,
} from "../../../types/offers";
import SlideCard from "../../../common/SlideCard";
import { EyeOutlined, PercentageOutlined, TagFilled } from "@ant-design/icons";
import {
  excursionOffer,
  flightOffer,
  hotelOffer,
  packageOffer,
} from "../../../api/offers";
import ShowExcursionOffer from "../../show/offers/ShowExcursionOffer";
import { useSearchParams } from "react-router";
import { Filter, QueryOptions } from "odata-query";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { isGuid } from "../../../common/functions";
import dayjs from "dayjs";
import { Package } from "../../../types/packages";
import ShowMiniOffer from "../../show/offers/ShowMiniOffer";
import ShowPackage from "../../show/offers/ShowPackage";
import ShowHotelOffer from "../../show/offers/ShowHotelOffer";
import ShowFlightOffer from "../../show/offers/ShowFlightOffer";
import {
  endDate,
  getPackageAvailability,
  getPackagePrice,
  startDate,
} from "../../../common/packages/functions";
import OfferFooterImage from "../../../common/OfferFooterImage";
import ReserveOnline from "../../../common/ReserveOnline";
import { usePagination } from "../../../common/pagination";
import { FetchOptions, odataOptions } from "../../../common/RemoteSelect";
import { ApiResponse } from "../../../types/api";

// the offers that have not started yet, searched in the server; the date is
// taken in every search and not when the module loads
const upcomingOfferOptions =
  <T extends { id: string; name: string }>(
    get: (query: Partial<QueryOptions<T>>) => Promise<ApiResponse<T[]>>
  ): FetchOptions =>
  (search, ids) =>
    odataOptions(get, {
      select: ["id", "name"],
      label: (x) => x.name,
      filter: { startDate: { ge: dayjs().toDate().valueOf() } },
    })(search, ids);

const excursionOfferOptions = upcomingOfferOptions(excursionOffer().get);
const hotelOfferOptions = upcomingOfferOptions(hotelOffer().get);
const flightOfferOptions = upcomingOfferOptions(flightOffer().get);

const PackageOffer = () => {
  const { get } = packageOffer();

  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState<boolean>(false);
  const [selected, setSelected] = useState<Package>();

  const [selectedHotelOffer, setSelectedHotelOffer] =
    useState<HotelOfferType>();
  const [selectedExcursionOffer, setSelectedExcursionOffer] =
    useState<ExcursionOfferType>();
  const [selectedFlightOffer, setSelectedFlightOffer] =
    useState<FlightOfferType>();
  const [data, setData] = useState<Package[]>([]);

  // the filters are in the url: changing them goes back to the first page
  const pagination = usePagination(10, searchParams.toString());

  const buildFilter = (): Filter => {
    const f: Filter[] = [];

    const excursion = searchParams.get("excursionOffer");
    if (excursion && isGuid(excursion)) {
      f.push({
        excursionOffers: {
          any: { id: { eq: { type: "guid", value: excursion } } },
        },
      });
    }

    const hotel = searchParams.get("hotelOffer");
    if (hotel && isGuid(hotel)) {
      f.push({
        hotelOffers: {
          any: { id: { eq: { type: "guid", value: hotel } } },
        },
      });
    }

    const flight = searchParams.get("flightOffer");
    if (flight && isGuid(flight)) {
      f.push({
        flightOffers: {
          any: { id: { eq: { type: "guid", value: flight } } },
        },
      });
    }

    const search = searchParams.get("search");
    if (search) f.push({ name: { contains: search } });

    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (start && end) {
      const a = parseInt(start);
      const b = parseInt(end);
      if (dayjs(a).isValid() && dayjs(b).isValid()) {
        const q = {
          all: {
            startDate: {
              ge: a,
            },
            endDate: {
              lt: b,
            },
          },
        };

        f.push({ hotelOffers: q, excursionOffers: q, flightOffers: q });
      }
    }

    return { and: f };
  };

  const buildPriceFilter = () => {
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    if (minPrice && maxPrice) {
      const a = parseInt(minPrice);
      const b = parseInt(maxPrice);
      if (a > 0 && b > 0) return [a, b];
    }

    return [];
  };

  const toDate = dayjs().toDate().valueOf();

  const load = async (filter: Filter) => {
    setLoading(true);

    const q = {
      all: {
        startDate: {
          ge: toDate,
        },
      },
    };

    const finalFilter = {
      and: [
        filter,
        {
          isSingleOffer: { eq: false },
        },
        { hotelOffers: q, excursionOffers: q, flightOffers: q },
      ],
    };

    const result = await get({
      ...pagination.query,
      select: ["id", "description", "name", "discount"],
      expand: {
        flightOffers: {
          select: [
            "name",
            "price",
            "startDate",
            "description",
            "endDate",
            "type",
            "availability",
          ],
          expand: {
            image: { select: ["id", "name", "url"] },
            flight: {
              select: ["company", "duration"],
              expand: {
                origin: {
                  select: ["name", "country"],
                },
                destination: {
                  select: ["name", "country"],
                },
              },
            },
            facilities: { select: ["name"] },
            reserves: { select: ["cant"] },
          },
        },
        hotelOffers: {
          select: [
            "name",
            "price",
            "startDate",
            "description",
            "endDate",
            "type",
            "availability",
          ],
          expand: {
            image: { select: ["id", "name", "url"] },
            hotel: {
              select: ["name", "category"],
              expand: { image: { select: ["id", "name", "url"] } },
            },
            facilities: { select: ["name"] },
            reserves: { select: ["cant"] },
          },
        },
        excursionOffers: {
          select: [
            "name",
            "price",
            "startDate",
            "description",
            "endDate",
            "type",
            "availability",
          ],
          expand: {
            image: { select: ["id", "name", "url"] },
            excursion: {
              select: ["name"],
              expand: {
                hotels: { select: ["id"] },
                image: { select: ["id", "name", "url"] },
              },
            },
            facilities: { select: ["name"] },
            reserves: { select: ["cant"] },
          },
        },
      },
      filter: finalFilter,
    });

    if (result.ok) {
      // sold out packages and the price (the sum of the offers minus the
      // discount) cannot be filtered in the server, so a page may show fewer
      // packages than its size
      const page = result.value || [];
      const filterPrice = buildPriceFilter();
      setData(
        page.filter((x) => {
          if (getPackageAvailability(x) <= 0) return false;

          if (filterPrice.length > 0) {
            const price = getPackagePrice(x);
            return price >= filterPrice[0] && price <= filterPrice[1];
          }

          return true;
        })
      );
      pagination.onLoaded(page.length, result.total ?? page.length);
    } else message.error(result.message);

    setLoading(false);
  };

  useEffect(() => {
    load(buildFilter());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, pagination.current, pagination.pageSize]);

  const filterExcursionOffer: FilterItem = {
    fetchOptions: excursionOfferOptions,
    name: "Excursion Offer",
    key: "excursionOffer",
    search: true,
    styles: { width: "150px" },
  };

  const filterHotelOffer: FilterItem = {
    fetchOptions: hotelOfferOptions,
    name: "Hotel Offer",
    key: "hotelOffer",
    search: true,
    styles: { width: "150px" },
  };

  const filterFlightOffer: FilterItem = {
    fetchOptions: flightOfferOptions,
    name: "Flight Offer",
    key: "flightOffer",
    search: true,
    styles: { width: "150px" },
  };

  const getOffers = (x: Package) => [
    ...x.hotelOffers,
    ...x.excursionOffers,
    ...x.flightOffers,
  ];

  return (
    <div className="m-5">
      <Row>
        <Col span={24}>
          <FilterSearch
            filters={[
              filterExcursionOffer,
              filterFlightOffer,
              filterHotelOffer,
            ]}
            loading={loading}
            packageOrOffer={true}
          />
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <ShowEntities
            loading={loading}
            data={data}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: pagination.onChange,
            }}
            content={(value: Package) => {
              const hotelOffers = value.hotelOffers.map((x) => (
                <div onClick={() => setSelectedHotelOffer(x)}>
                  <ShowMiniOffer offer={x} />
                </div>
              ));
              const excursionOffers = value.excursionOffers.map((x) => (
                <div onClick={() => setSelectedExcursionOffer(x)}>
                  <ShowMiniOffer offer={x} />
                </div>
              ));
              const flightOffers = value.flightOffers.map((x) => (
                <div onClick={() => setSelectedFlightOffer(x)}>
                  <ShowMiniOffer offer={x} />
                </div>
              ));

              return (
                <SlideCard
                  data={[...hotelOffers, ...excursionOffers, ...flightOffers]}
                  size="4"
                />
              );
            }}
            actions={(value: Package) => [
              <Tooltip title="Show Package">
                <EyeOutlined
                  style={{ fontSize: "20px" }}
                  onClick={() => setSelected(value)}
                />
              </Tooltip>,
              <Tooltip title="Availability">
                <TagFilled />{" "}
                {getPackageAvailability(value)}
              </Tooltip>,

              <Tooltip title="Discount">
                <PercentageOutlined />{" "}
                {value.discount} %
              </Tooltip>,
            ]}
            convert={(value: Package) => ({
              title: value.name,
              image: getOffers(value)[0].image,
              description: value.description,
              footerImage: (
                <OfferFooterImage
                  reserveBtn={
                    <ReserveOnline
                      reload={() => load(buildFilter())}
                      isSingleOffer={false}
                      loading={loading}
                      setLoading={setLoading}
                      id={value.id}
                      availability={getPackageAvailability(value)}
                    />
                  }
                  price={getPackagePrice(value)}
                  startDate={startDate(value)}
                  endDate={endDate(value)}
                />
              ),
            })}
          />
        </Col>
      </Row>

      {selected && (
        <ShowPackage
          packageOffer={selected}
          open={true}
          onOk={() => setSelected(undefined)}
        />
      )}
      {selectedHotelOffer && (
        <ShowHotelOffer
          hoteloffer={selectedHotelOffer}
          onOk={() => setSelectedHotelOffer(undefined)}
          open={true}
        />
      )}
      {selectedExcursionOffer && (
        <ShowExcursionOffer
          excursionOffer={selectedExcursionOffer}
          onOk={() => setSelectedExcursionOffer(undefined)}
          open={true}
        />
      )}
      {selectedFlightOffer && (
        <ShowFlightOffer
          flightOffer={selectedFlightOffer}
          onOk={() => setSelectedFlightOffer(undefined)}
          open={true}
        />
      )}
    </div>
  );
};

export default PackageOffer;
