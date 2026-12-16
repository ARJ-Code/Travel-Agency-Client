import { Col, Row } from "antd";
import { useTranslation } from "react-i18next";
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
import { QueryOptions } from "odata-query";
import { Filter } from "../../../types/odata";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { isGuid } from "../../../common/functions";
import { Package } from "../../../types/packages";
import ShowMiniOffer from "../../show/offers/ShowMiniOffer";
import ShowPackage from "../../show/offers/ShowPackage";
import ShowHotelOffer from "../../show/offers/ShowHotelOffer";
import ShowFlightOffer from "../../show/offers/ShowFlightOffer";
import {
  availablePackageFilter,
  getPackageAvailability,
  packageAgency,
  packageDates,
} from "../../../common/packages/functions";
import OfferFooterImage from "../../../common/OfferFooterImage";
import ReserveOnline from "../../../common/ReserveOnline";
import { dateParam, searchParamsFilters, useCatalog } from "../../../common/catalog";
import { FetchOptions } from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import { ApiResponse } from "../../../types/api";
import { onSaleFilter } from "../../../common/offers/functions";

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
      filter: onSaleFilter(),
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
  const start = dateParam(params, "start");
  const end = dateParam(params, "end");
  if (!(start && end)) return [];

  // the offers without dates can be booked any day
  const q = {
    all: { or: [{ and: [{ startDate: { ge: start } }, { endDate: { lt: end } }] }, { startDate: { eq: null } }] },
  };
  return [{ hotelOffers: q, excursionOffers: q, flightOffers: q }];
};

const PackageOffer = () => {
  const { t } = useTranslation("catalog");
  const { get } = packageOffer();

  const [selected, setSelected] = useState<Package>();

  const [selectedHotelOffer, setSelectedHotelOffer] =
    useState<HotelOfferType>();
  const [selectedExcursionOffer, setSelectedExcursionOffer] =
    useState<ExcursionOfferType>();
  const [selectedFlightOffer, setSelectedFlightOffer] =
    useState<FlightOfferType>();

  // the packages of several offers whose offers have not started and that
  // still have places
  const { data, loading, setLoading, reload, pagination } = useCatalog<Package>(
    (params, page) => {
      const upcoming = { all: onSaleFilter() };

      return get({
        ...page,
        select: ["id", "description", "name", "discount", "price", "currency"],
        expand: {
          flightOffers: {
            select: [
              "name",
              "price",
              "currency",
              "startDate",
              "description",
              "endDate",
              "saleUntil",
              "type",
              "availability",
              "reserved",
              "agencyId",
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
              "currency",
              "startDate",
              "description",
              "endDate",
              "saleUntil",
              "type",
              "availability",
              "reserved",
              "agencyId",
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
              "currency",
              "startDate",
              "description",
              "endDate",
              "saleUntil",
              "type",
              "availability",
              "reserved",
              "agencyId",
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
            ...searchParamsFilters(params, { price: true }),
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
    }
  );

  const filterExcursionOffer: FilterItem = {
    fetchOptions: excursionOfferOptions,
    name: t("packages.filters.excursionOffer"),
    key: "excursionOffer",
    search: true,
    styles: { width: "150px" },
  };

  const filterHotelOffer: FilterItem = {
    fetchOptions: hotelOfferOptions,
    name: t("packages.filters.hotelOffer"),
    key: "hotelOffer",
    search: true,
    styles: { width: "150px" },
  };

  const filterFlightOffer: FilterItem = {
    fetchOptions: flightOfferOptions,
    name: t("packages.filters.flightOffer"),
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
                label={t("card.details")}
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction icon={<TagFilled />} label={t("card.left", { count: getPackageAvailability(value) })} />,

              <CardAction
                icon={<PercentageOutlined />}
                label={t("card.off", { discount: value.discount })}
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
                      agencyId={packageAgency(value)}
                      isSingleOffer={false}
                      loading={loading}
                      setLoading={setLoading}
                      id={value.id}
                      availability={getPackageAvailability(value)}
                      dates={packageDates(value)}
                    />
                  }
                  price={value.price}
                  currency={value.currency}
                  dates={packageDates(value)}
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
