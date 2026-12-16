import { useState } from "react";
import { flight, city } from "../../../api/services";
import { City, Flight } from "../../../types/services";
import { EyeOutlined, TagFilled } from "@ant-design/icons";
import ShowEntities from "../../../common/ShowEntities";
import CardAction from "../../../common/CardAction";
import SlideCard from "../../../common/SlideCard";
import ShowFlight from "../../show/services/ShowFlight";
import { buildDuration } from "../../../common/format";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import ShowCity, { ShowMiniCity } from "../../show/services/ShowCity";
import { idParamFilter, useCatalog } from "../../../common/catalog";
import { odataOptions } from "../../../common/odataOptions";
import { countryName } from "../../../common/countries";

const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "countryCode"],
  label: (p) => `${p.name}, ${countryName(p.countryCode)}`,
});

const Flights = () => {
  const { t } = useTranslation("catalog");
  const { get } = flight();

  const navigate = useNavigate();

  const [selected, setSelected] = useState<Flight>();
  const [selectedCity, setSelectedCity] = useState<City>();

  const { data, loading, pagination } = useCatalog<Flight>((params, page) => {
    // the flights have no name: the search is on the company
    const search = params.get("search");

    return get({
      ...page,
      select: ["id", "company", "duration"],
      expand: {
        origin: {
          select: ["name", "countryCode"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        destination: {
          select: ["name", "countryCode"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
      },
      filter: {
        and: [
          ...(search ? [{ company: { contains: search } }] : []),
          ...idParamFilter(params, "origin", "origin"),
          ...idParamFilter(params, "destination", "destination"),
        ],
      },
    });
  });

  const originFilter: FilterItem = {
    name: t("flights.origin"),
    key: "origin",
    fetchOptions: cityOptions,
    search: true,
    styles: { width: "150px" },
  };

  const destinationFilter: FilterItem = {
    name: t("flights.destination"),
    key: "destination",
    fetchOptions: cityOptions,
    search: true,
    styles: { width: "150px" },
  };

  return (
    <div className="m-5">
      <FilterSearch
        filters={[originFilter, destinationFilter]}
        loading={loading}
      />
      <ShowEntities
        loading={loading}
        data={data}
        pagination={pagination}
        content={(value: Flight) => {
          const places = [
            <div onClick={() => setSelectedCity(value.origin)}>
              <ShowMiniCity city={value.origin} ribbon={t("flights.origin")} />
            </div>,
            <div onClick={() => setSelectedCity(value.destination)}>
              <ShowMiniCity city={value.destination} ribbon={t("flights.destination")} />
            </div>,
          ];

          return <SlideCard data={places} size="4" />;
        }}
        actions={(value: Flight) => [
          <CardAction
                icon={<EyeOutlined />}
                label={t("card.details")}
                onClick={() => setSelected(value)}
                primary
              />,
          <CardAction
                icon={<TagFilled />}
                label={t("card.seeOffers")}
                onClick={() => navigate(`/offer/flight?flight=${value.id}`) }
              />,
        ]}
        convert={(value: Flight) => ({
          title: value.company,
          description: t("flights.description", {
            origin: value.origin.name,
            destination: value.destination.name,
            duration: buildDuration(value),
          }),
          image: value.origin.image,
        })}
      />
      {selected && (
        <ShowFlight
          open={true}
          onOk={() => setSelected(undefined)}
          flight={selected}
        />
      )}
      {selectedCity && (
        <ShowCity
          city={selectedCity}
          open={true}
          onOk={() => setSelectedCity(undefined)}
        />
      )}
    </div>
  );
};

export default Flights;
