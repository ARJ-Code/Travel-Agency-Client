import { Col, Row } from "antd";
import { useTranslation } from "react-i18next";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import { useState } from "react";
import { FlightOfferType, ReactionState } from "../../../types/offers";
import SlideCard from "../../../common/SlideCard";
import ShowFlight, { ShowMiniFlight } from "../../show/services/ShowFlight";
import { DislikeFilled, EyeOutlined, LikeFilled, TagFilled } from "@ant-design/icons";
import { flightOffer } from "../../../api/offers";
import ShowFlightOffer from "../../show/offers/ShowFlightOffer";
import { Flight } from "../../../types/services";
import { flight } from "../../../api/services";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { UserContext } from "../../../context/UserContext";
import { useContext } from "react";
import { selectedReaction } from "../../../common/offers/reactions";
import {
  availableOfferFilter,
  offerAvailability,
  onSaleFilter,
} from "../../../common/offers/functions";
import ReserveOnline from "../../../common/ReserveOnline";
import OfferFooterImage from "../../../common/OfferFooterImage";
import {
  agencyParamFilter,
  idParamFilter,
  searchParamsFilters,
  useCatalog,
  useReactions,
} from "../../../common/catalog";
import { odataOptions } from "../../../common/odataOptions";
import i18n from "../../../i18n";

const flightOptions = odataOptions(flight().get, {
  select: ["id", "company"],
  expand: {
    origin: {
      select: ["name"],
    },
    destination: {
      select: ["name"],
    },
  },
  // translated when the options are fetched, in the language of that moment
  label: (x) =>
    i18n.t("flightOffers.flightOption", {
      ns: "catalog",
      company: x.company,
      origin: x.origin.name,
      destination: x.destination.name,
    }),
  searchField: "company",
});

const FlightOffer = () => {
  const { t } = useTranslation("catalog");
  const { get } = flightOffer();

  const { user } = useContext(UserContext);
  const [selected, setSelected] = useState<FlightOfferType>();
  const [selectedFlight, setSelectedFlight] = useState<Flight>();

  // the offers that have not started and still have places
  const { data, setData, loading, setLoading, reload, pagination } =
    useCatalog<FlightOfferType>((params, page) =>
      get({
        ...page,
        select: [
          "id",
          "availability",
          "reserved",
          "name",
          "description",
          "startDate",
          "endDate",
          "saleUntil",
          "price",
          "currency",
          "agencyId",
        ],
        expand: {
          image: { select: ["id", "name", "url"] },
          flight: {
            select: ["id", "company", "duration"],
            expand: {
              origin: {
                select: ["name", "country"],
                expand: { image: { select: ["id", "name", "url"] } },
              },
              destination: {
                select: ["name", "country"],
                expand: { image: { select: ["id", "name", "url"] } },
              },
            },
          },
          reactions: { select: ["reactionState", "touristId", "id"] },
          facilities: { select: ["id", "name"] },
        },
        filter: {
          and: [
            ...idParamFilter(params, "flight", "flight"),
            ...agencyParamFilter(params),
            ...searchParamsFilters(params, { dates: true, price: true }),
            onSaleFilter(),
            availableOfferFilter,
          ],
        },
      })
    );
  const react = useReactions<FlightOfferType>(setData);

  const filterFlight: FilterItem = {
    fetchOptions: flightOptions,
    name: t("flightOffers.filters.flight"),
    key: "flight",
    search: true,
    styles: { width: "200px" },
  };

  return (
    <div className="m-5">
      <Row>
        <Col span={24}>
          <FilterSearch
            filters={[filterFlight]}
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
            content={(value: FlightOfferType) => {
              return (
                <SlideCard
                  data={[
                    <div onClick={() => setSelectedFlight(value.flight)}>
                      <ShowMiniFlight flight={value.flight} />
                    </div>,
                  ]}
                  size="4"
                />
              );
            }}
            actions={(value: FlightOfferType) => [
              <CardAction
                icon={<EyeOutlined />}
                label={t("card.details")}
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction icon={<TagFilled />} label={t("card.left", { count: offerAvailability(value) })} />,
              <>
                <LikeFilled
                  style={
                    selectedReaction(user, value, ReactionState.Like)
                      ? { color: "gold", fontSize: "18px" }
                      : { fontSize: "18px" }
                  }
                  onClick={() => react(value, ReactionState.Like)}
                />{" "}
                {
                  value.reactions?.filter(
                    (x) => x.reactionState === ReactionState.Like
                  ).length
                }
              </>,
              <>
                <DislikeFilled
                  style={
                    selectedReaction(user, value, ReactionState.Dislike)
                      ? { color: "gold", fontSize: "18px" }
                      : { fontSize: "18px" }
                  }
                  onClick={() => react(value, ReactionState.Dislike)}
                />{" "}
                {
                  value.reactions?.filter(
                    (x) => x.reactionState === ReactionState.Dislike
                  ).length
                }
              </>,
            ]}
            convert={(value: FlightOfferType) => ({
              title: value.name,
              image: value.image,
              description: value.description,
              footerImage: (
                <OfferFooterImage
                  reserveBtn={
                    <ReserveOnline
                      reload={() => reload()}
                      agencyId={value.agencyId}
                      isSingleOffer={true}
                      loading={loading}
                      setLoading={setLoading}
                      id={value.id}
                      availability={offerAvailability(value)}
                      dates={value}
                    />
                  }
                  price={value.price}
                  currency={value.currency}
                  dates={value}
                />
              ),
            })}
          />
        </Col>
      </Row>

      {selected && (
        <ShowFlightOffer
          flightOffer={selected}
          open={true}
          onOk={() => setSelected(undefined)}
        />
      )}
      {selectedFlight && (
        <ShowFlight
          flight={selectedFlight}
          open={true}
          onOk={() => setSelectedFlight(undefined)}
        />
      )}
    </div>
  );
};

export default FlightOffer;
