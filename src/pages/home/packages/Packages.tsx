import { Col, Row } from "antd";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import { useState } from "react";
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
import { QueryOptions } from "odata-query";
import { Filter } from "../../../types/odata";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { isGuid } from "../../../common/functions";
import dayjs from "dayjs";
import { Package } from "../../../types/packages";
import ShowMiniOffer from "../../show/offers/ShowMiniOffer";
import ShowPackage from "../../show/offers/ShowPackage";
import ShowHotelOffer from "../../show/offers/ShowHotelOffer";
import ShowFlightOffer from "../../show/offers/ShowFlightOffer";
import {
  availablePackageFilter,
  endDate,
  getPackageAvailability,
  getPackagePrice,
  startDate,
} from "../../../common/packages/functions";
import OfferFooterImage from "../../../common/OfferFooterImage";
import ReserveOnline from "../../../common/ReserveOnline";
import { searchParamsFilters, useCatalog } from "../../../common/catalog";
import { FetchOptions } from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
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

// the packages that contain the offer of a param (?hotelOffer=...)
const containsOfferFilter = (
  params: URLSearchParams,
  param: string,
  field: string
): Filter[] => {
  const id = params.get(param);
  return id && isGuid(id)
    ? [{ [field]: { any: { id: { eq: { type: "guid", value: id } } } } }]
    : [];
};

// the packages whose offers are all between the dates of the url
const packageDatesFilter = (params: URLSearchParams): Filter[] => {
  const start = Number(params.get("start"));
  const end = Number(params.get("end"));
  if (!(start && end && dayjs(start).isValid() && dayjs(end).isValid()))
    return [];

  const q = { all: { startDate: { ge: start }, endDate: { lt: end } } };
  return [{ hotelOffers: q, excursionOffers: q, flightOffers: q }];
};

const PackageOffer = () => {
  const { get } = packageOffer();

  const [searchParams] = useSearchParams();

  const [selected, setSelected] = useState<Package>();

  const [selectedHotelOffer, setSelectedHotelOffer] =
    useState<HotelOfferType>();
  const [selectedExcursionOffer, setSelectedExcursionOffer] =
    useState<ExcursionOfferType>();
  const [selectedFlightOffer, setSelectedFlightOffer] =
    useState<FlightOfferType>();

  // the price (the sum of the offers minus the discount) cannot be filtered in
  // the server, so a page may show fewer packages than its size
  const minPrice = Number(searchParams.get("minPrice"));
  const maxPrice = Number(searchParams.get("maxPrice"));
  const inPriceRange = (x: Package) => {
    if (!(minPrice > 0 && maxPrice > 0)) return true;
    const price = getPackagePrice(x);
    return price >= minPrice && price <= maxPrice;
  };

  // the packages of several offers whose offers have not started and that
  // still have places
  const { data, loading, setLoading, reload, pagination } = useCatalog<Package>(
    (params, page) => {
      const upcoming = { all: { startDate: { ge: Date.now() } } };

      return get({
        ...page,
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
              "reserved",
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
              "reserved",
            ],
            expand: {
              image: { select: ["id", "name", "url"] },
              hotel: {
                select: ["name", "category"],
                expand: { image: { select: ["id", "name", "url"] } },
              },
              facilities: { select: ["name"] },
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
              "reserved",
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
            },
          },
        },
        filter: {
          and: [
            ...containsOfferFilter(params, "excursionOffer", "excursionOffers"),
            ...containsOfferFilter(params, "hotelOffer", "hotelOffers"),
            ...containsOfferFilter(params, "flightOffer", "flightOffers"),
            ...searchParamsFilters(params),
            ...packageDatesFilter(params),
            availablePackageFilter,
            { isSingleOffer: { eq: false } },
            {
              hotelOffers: upcoming,
              excursionOffers: upcoming,
              flightOffers: upcoming,
            },
          ],
        },
      });
    },
    inPriceRange
  );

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
            pagination={pagination}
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
              <CardAction
                icon={<EyeOutlined />}
                label="Details"
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction icon={<TagFilled />} label={`${getPackageAvailability(value)} left`} />,

              <CardAction
                icon={<PercentageOutlined />}
                label={`${value.discount} % off`}
              />,
            ]}
            convert={(value: Package) => ({
              title: value.name,
              image: getOffers(value)[0].image,
              description: value.description,
              footerImage: (
                <OfferFooterImage
                  reserveBtn={
                    <ReserveOnline
                      reload={() => reload()}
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
