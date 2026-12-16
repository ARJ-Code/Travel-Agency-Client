import { Col, Row } from "antd";
import { useTranslation } from "react-i18next";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import { useState } from "react";
import { ExcursionOfferType, ReactionState } from "../../../types/offers";
import SlideCard from "../../../common/SlideCard";
import ShowExcursion, {
  ShowMiniExcursion,
} from "../../show/services/ShowExcursion";
import { DislikeFilled, EyeOutlined, LikeFilled, TagFilled } from "@ant-design/icons";
import { excursionOffer } from "../../../api/offers";
import ShowExcursionOffer from "../../show/offers/ShowExcursionOffer";
import { Excursion } from "../../../types/services";
import { excursion } from "../../../api/services";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { UserContext } from "../../../context/UserContext";
import { useContext } from "react";
import { selectedReaction } from "../../../common/offers/reactions";
import {
  availableOfferFilter,
  offerAvailability,
  onSaleFilter,
} from "../../../common/offers/functions";
import OfferFooterImage from "../../../common/OfferFooterImage";
import ReserveOnline from "../../../common/ReserveOnline";
import {
  agencyParamFilter,
  idParamFilter,
  searchParamsFilters,
  useCatalog,
  useReactions,
} from "../../../common/catalog";
import { odataOptions } from "../../../common/odataOptions";

const excursionOptions = odataOptions(excursion().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const ExcursionOffer = () => {
  const { t } = useTranslation("catalog");
  const { get } = excursionOffer();

  const { user } = useContext(UserContext);
  const [selected, setSelected] = useState<ExcursionOfferType>();
  const [selectedExcursion, setSelectedExcursion] = useState<Excursion>();

  // the offers that have not started and still have places
  const { data, setData, loading, setLoading, reload, pagination } =
    useCatalog<ExcursionOfferType>((params, page) =>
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
          excursion: {
            select: ["id", "name"],
            expand: {
              image: { select: ["id", "name", "url"] },
              places: {
                select: ["id", "name"],
                expand: {
                  image: { select: ["id", "name", "url"] },
                },
              },
              activities: {
                select: ["id", "name"],
                expand: {
                  image: { select: ["id", "name", "url"] },
                },
              },
              hotels: {
                select: ["id", "name"],
                expand: {
                  image: { select: ["id", "name", "url"] },
                },
              },
            },
          },
          reactions: { select: ["reactionState", "touristId", "id"] },
          facilities: { select: ["id", "name"] },
        },
        filter: {
          and: [
            ...idParamFilter(params, "excursion", "excursion"),
            ...agencyParamFilter(params),
            ...searchParamsFilters(params, { dates: true, price: true }),
            onSaleFilter(),
            availableOfferFilter,
          ],
        },
      })
    );
  const react = useReactions<ExcursionOfferType>(setData);

  const filterExcursion: FilterItem = {
    fetchOptions: excursionOptions,
    name: t("excursionOffers.filters.excursion"),
    key: "excursion",
    search: true,
    styles: { width: "200px" },
  };

  return (
    <div className="m-5">
      <Row>
        <Col span={24}>
          <FilterSearch
            filters={[filterExcursion]}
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
            content={(value: ExcursionOfferType) => {
              return (
                <SlideCard
                  data={[
                    <div onClick={() => setSelectedExcursion(value.excursion)}>
                      <ShowMiniExcursion excursion={value.excursion} />
                    </div>,
                  ]}
                  size="4"
                />
              );
            }}
            actions={(value: ExcursionOfferType) => [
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
                      ? { color: "gold", fontSize: "20px" }
                      : { fontSize: "20px" }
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
                      ? { color: "gold", fontSize: "20px" }
                      : { fontSize: "20px" }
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
            convert={(value: ExcursionOfferType) => ({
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
        <ShowExcursionOffer
          excursionOffer={selected}
          open={true}
          onOk={() => setSelected(undefined)}
        />
      )}
      {selectedExcursion && (
        <ShowExcursion
          excursion={selectedExcursion}
          open={true}
          onOk={() => setSelectedExcursion(undefined)}
        />
      )}
    </div>
  );
};

export default ExcursionOffer;
