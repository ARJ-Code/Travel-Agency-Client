import { useState } from "react";
import { hotel } from "../../../api/services";
import { Hotel, HotelCategory, TouristPlace } from "../../../types/services";
import { Col, Row } from "antd";
import { EyeOutlined, TagFilled } from "@ant-design/icons";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import ShowPlace, { ShowMiniPlace } from "../../show/services/ShowPlace";
import ShowHotel from "../../show/services/ShowHotel";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Filter } from "../../../types/odata";
import SlideCard from "../../../common/SlideCard";
import { HotelCategoryComp } from "../../../common/service/HotelCategory";
import { searchParamsFilters, useCatalog } from "../../../common/catalog";

// ?category=<index of HotelCategory>
const categoryFilter = (params: URLSearchParams): Filter[] => {
  const category = params.get("category");
  if (!category) return [];
  const categoryValue = Number(category);
  return Number.isInteger(categoryValue)
    ? [{ category: HotelCategory[categoryValue] }]
    : [];
};

const Hotels = () => {
  const { t } = useTranslation("catalog");
  const { get } = hotel();

  const navigate = useNavigate();

  const [selected, setSelected] = useState<Hotel>();
  const [selectedPlace, setSelectedPlace] = useState<TouristPlace>();

  const { data, loading, pagination } = useCatalog<Hotel>((params, page) =>
    get({
      ...page,
      select: ["id", "name", "category"],
      expand: {
        image: {
          select: ["id", "name", "url"],
        },
        touristPlace: {
          select: ["name", "description", "address"],
          expand: {
            image: {
              select: ["id", "name", "url"],
            },
            city: { select: ["name", "countryCode"] },
          },
        },
      },
      filter: { and: [...searchParamsFilters(params), ...categoryFilter(params)] },
    })
  );

  const filterItem: FilterItem = {
    options: [
      {
        label: <HotelCategoryComp x={HotelCategory.OneStar} />,
        value: "0",
        key: 1,
      },
      {
        label: <HotelCategoryComp x={HotelCategory.TwoStars} />,
        value: "1",
        key: 2,
      },
      {
        label: <HotelCategoryComp x={HotelCategory.ThreeStars} />,
        value: "2",
        key: 3,
      },
      {
        label: <HotelCategoryComp x={HotelCategory.FourStars} />,
        value: "3",
        key: 4,
      },
      {
        label: <HotelCategoryComp x={HotelCategory.FiveStars} />,
        value: "4",
        key: 5,
      },
    ],
    name: t("hotels.filters.category"),
    key: "category",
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
            content={(value: Hotel) => {
              const place = (
                <div onClick={() => setSelectedPlace(value.touristPlace)}>
                  <ShowMiniPlace place={value.touristPlace} />
                </div>
              );

              return <SlideCard data={[place]} size="4" />;
            }}
            actions={(value: Hotel) => [
              <CardAction
                icon={<EyeOutlined />}
                label={t("card.details")}
                onClick={() => setSelected(value)}
                primary
              />,
              <CardAction
                icon={<TagFilled />}
                label={t("card.seeOffers")}
                onClick={() => navigate(`/offer/hotel?hotel=${value.id}`)}
              />,
            ]}
            convert={(value: Hotel) => ({
              title: value.name,
              description: <HotelCategoryComp x={value.category} />,
              image: value.image,
            })}
          />
        </Col>
      </Row>

      {selected && (
        <ShowHotel
          open={true}
          onOk={() => setSelected(undefined)}
          hotel={selected}
        />
      )}
      {selectedPlace && (
        <ShowPlace
          place={selectedPlace}
          open={true}
          onOk={() => setSelectedPlace(undefined)}
        />
      )}
    </div>
  );
};

export default Hotels;
