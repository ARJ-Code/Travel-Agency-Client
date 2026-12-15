import { Col, Row } from "antd";
import { useContext, useState } from "react";
import { hotelOffer } from "../../../api/offers";
import { hotel } from "../../../api/services";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import SlideCard from "../../../common/SlideCard";
import { UserContext } from "../../../context/UserContext";
import { HotelOfferType, ReactionState } from "../../../types/offers";
import { Hotel } from "../../../types/services";
import ShowHotelOffer from "../../show/offers/ShowHotelOffer";
import { ShowMiniHotel } from "../../show/services/ShowHotel";
import { DislikeFilled, EyeOutlined, LikeFilled, TagFilled } from "@ant-design/icons";
import ShowHotel from "../../show/services/ShowHotel";
import { selectedReaction } from "../../../common/offers/reactions";
import {
  availableOfferFilter,
  offerAvailability,
} from "../../../common/offers/functions";
import ReserveOnline from "../../../common/ReserveOnline";
import OfferFooterImage from "../../../common/OfferFooterImage";
import {
  idParamFilter,
  searchParamsFilters,
  useCatalog,
  useReactions,
} from "../../../common/catalog";
import { odataOptions } from "../../../common/odataOptions";

const hotelOptions = odataOptions(hotel().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const HotelOffer = () => {
  const { get } = hotelOffer();

  const { user } = useContext(UserContext);
  const [selected, setSelected] = useState<HotelOfferType>();
  const [selectedHotel, setSelectedHotel] = useState<Hotel>();

  // the offers that have not started and still have places
  const { data, setData, loading, setLoading, reload, pagination } =
    useCatalog<HotelOfferType>((params, page) =>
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
          "price",
          "currency",
        ],
        expand: {
          image: { select: ["id", "name", "url"] },
          hotel: {
            select: ["id", "name", "category"],
            expand: {
              image: { select: ["id", "name", "url"] },

              touristPlace: {
                select: ["name", "description"],
                expand: { image: { select: ["id", "name", "url"] } },
              },
            },
          },
          reactions: { select: ["reactionState", "touristId", "id"] },
          facilities: { select: ["id", "name"] },
        },
        filter: {
          and: [
            ...idParamFilter(params, "hotel", "hotel"),
            ...searchParamsFilters(params, { dates: true, price: true }),
            { startDate: { ge: new Date() } },
            availableOfferFilter,
          ],
        },
      })
    );
  const react = useReactions<HotelOfferType>(setData);

  const filterHotel: FilterItem = {
    fetchOptions: hotelOptions,
    name: "Hotel",
    search: true,
    styles: { width: "200px" },
  };

  return (
    <div className="m-5">
      <Row>
        <Col span={24}>
          <FilterSearch
            filters={[filterHotel]}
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
            content={(value: HotelOfferType) => {
              return (
                <SlideCard
                  data={[
                    <div onClick={() => setSelectedHotel(value.hotel)}>
                      <ShowMiniHotel hotel={value.hotel} />
                    </div>,
                  ]}
                  size="4"
                />
              );
            }}
            actions={(value: HotelOfferType) => [
              <CardAction
                icon={<EyeOutlined />}
                label="Details"
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction icon={<TagFilled />} label={`${offerAvailability(value)} left`} />,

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
                />
                {
                  value.reactions?.filter(
                    (x) => x.reactionState === ReactionState.Dislike
                  ).length
                }
              </>,
            ]}
            convert={(value: HotelOfferType) => ({
              title: value.name,
              image: value.image,
              description: value.description,
              footerImage: (
                <OfferFooterImage
                  reserveBtn={
                    <ReserveOnline
                      reload={() => reload()}
                      isSingleOffer={true}
                      loading={loading}
                      setLoading={setLoading}
                      id={value.id}
                      availability={offerAvailability(value)}
                    />
                  }
                  price={value.price}
                  currency={value.currency}
                  startDate={value.startDate}
                  endDate={value.endDate}
                />
              ),
            })}
          />
        </Col>
      </Row>

      {selected && (
        <ShowHotelOffer
          hoteloffer={selected}
          open={true}
          onOk={() => setSelected(undefined)}
        />
      )}
      {selectedHotel && (
        <ShowHotel
          hotel={selectedHotel}
          open={true}
          onOk={() => setSelectedHotel(undefined)}
        />
      )}
    </div>
  );
};

export default HotelOffer;
