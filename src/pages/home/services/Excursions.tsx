import { ReactNode, useState } from "react";
import { excursion } from "../../../api/services";
import {
  Excursion,
  Hotel,
  TouristActivity,
  TouristPlace,
} from "../../../types/services";
import { Col, Row } from "antd";
import { EyeOutlined, TagFilled } from "@ant-design/icons";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import ShowExcursion from "../../show/services/ShowExcursion";
import ShowPlace, { ShowMiniPlace } from "../../show/services/ShowPlace";
import ShowTouristActivity, {
  ShowMiniTouristActivity,
} from "../../show/services/ShowActivity";
import ShowHotel, { ShowMiniHotel } from "../../show/services/ShowHotel";
import SlideCard from "../../../common/SlideCard";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Filter } from "../../../types/odata";
import { searchParamsFilters, useCatalog } from "../../../common/catalog";

// ?type=overNight (with hotels) or ?type=simple (without them)
const typeFilter = (params: URLSearchParams): Filter[] => {
  const type = params.get("type");
  if (type === "overNight") return [{ hotels: { any: {} } }];
  if (type === "simple") return [{ not: { hotels: { any: {} } } }];
  return [];
};

const Excursions = () => {
  const { t } = useTranslation("catalog");
  const { get } = excursion();

  const navigate = useNavigate();

  const [selected, setSelected] = useState<Excursion>();
  const [selectedPlace, setSelectedPlace] = useState<TouristPlace>();
  const [selectedActivity, setSelectedActivity] = useState<TouristActivity>();
  const [selectedHotel, setSelectedHotel] = useState<Hotel>();

  const { data, loading, pagination } = useCatalog<Excursion>((params, page) =>
    get({
      ...page,
      select: ["id", "name"],
      expand: {
        places: {
          select: ["name", "description", "address"],
          expand: {
            image: { select: ["id", "name", "url"] },
            city: { select: ["name", "countryCode"] },
          },
        },
        activities: {
          select: ["name", "description"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        hotels: {
          select: ["name", "category"],
          expand: {
            image: {
              select: ["id", "name", "url"],
            },
            touristPlace: {
              select: ["name", "description"],
              expand: {
                image: {
                  select: ["id", "name", "url"],
                },
                city: { select: ["name", "countryCode"] },
              },
            },
          },
        },
        image: { select: ["id", "name", "url"] },
      },
      filter: { and: [...typeFilter(params), ...searchParamsFilters(params)] },
    })
  );

  const filterItem: FilterItem = {
    options: [
      { key: 1, label: t("excursions.filters.simple"), value: "simple" },
      { key: 2, label: t("excursions.filters.overNight"), value: "overNight" },
    ],
    name: t("excursions.filters.type"),
    key: "type",
    styles: { width: "120px" },
  };

  return (
    <div className="m-5">
      <Row>
        <Col span={24}>
          <FilterSearch filters={[filterItem]} loading={loading} />
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <ShowEntities
            loading={loading}
            data={data}
            pagination={pagination}
            content={(value: Excursion) => {
              let node: ReactNode[] = [];

              const places = value.places.map((p) => (
                <div onClick={() => setSelectedPlace(p)}>
                  <ShowMiniPlace place={p} />
                </div>
              ));
              const activities = value.activities.map((a) => (
                <div onClick={() => setSelectedActivity(a)}>
                  <ShowMiniTouristActivity touristActivity={a} />
                </div>
              ));

              const hotels = value.hotels.map((a) => (
                <div onClick={() => setSelectedHotel(a)}>
                  <ShowMiniHotel hotel={a} />
                </div>
              ));

              node = node.concat(places);
              node = node.concat(activities);
              node = node.concat(hotels);

              return <SlideCard data={node} size="4" />;
            }}
            actions={(value: Excursion) => [
              <CardAction
                icon={<EyeOutlined />}
                label={t("card.details")}
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction
                icon={<TagFilled />}
                label={t("card.seeOffers")}
                onClick={() => navigate(`/offer/excursion?excursion=${value.id}`) }
              />,
            ]}
            convert={(value: Excursion) => ({
              title: value.name,
              image: value.image,
            })}
          />
        </Col>
      </Row>

      {selected && (
        <ShowExcursion
          open={true}
          onOk={() => setSelected(undefined)}
          excursion={selected}
        />
      )}
      {selectedPlace && (
        <ShowPlace
          place={selectedPlace}
          open={true}
          onOk={() => setSelectedPlace(undefined)}
        />
      )}
      {selectedActivity && (
        <ShowTouristActivity
          open={true}
          touristActivity={selectedActivity}
          onOk={() => setSelectedActivity(undefined)}
        />
      )}
      {selectedHotel && (
        <ShowHotel
          open={true}
          hotel={selectedHotel}
          onOk={() => setSelectedHotel(undefined)}
        />
      )}
    </div>
  );
};

export default Excursions;
