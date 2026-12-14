import { useEffect, useState } from "react";
import { flight, city } from "../../../api/services";
import { City, Flight } from "../../../types/services";
import { Tooltip, message } from "antd";
import { EyeOutlined, TagFilled } from "@ant-design/icons";
import ShowEntities from "../../../common/ShowEntities";
import SlideCard from "../../../common/SlideCard";
import ShowFlight from "../../show/services/ShowFlight";
import { buildDuration } from "../../../common/format";
import FilterSearch, { FilterItem } from "../../../common/FilterSearch";
import { Filter } from "../../../types/odata";
import { useNavigate, useSearchParams } from "react-router";
import { isGuid } from "../../../common/functions";
import ShowCity, { ShowMiniCity } from "../../show/services/ShowCity";
import { usePagination } from "../../../common/pagination";
import { odataOptions } from "../../../common/odataOptions";

const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "country"],
  label: (p) => `${p.name}, ${p.country}`,
});

const Flights = () => {
  const { get } = flight();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [data, setData] = useState<Flight[]>([]);
  const [selected, setSelected] = useState<Flight>();
  const [selectedCity, setSelectedCity] = useState<City>();

  const [loading, setLoading] = useState<boolean>(false);

  // the filters are in the url: changing them goes back to the first page
  const pagination = usePagination(10, searchParams.toString());

  const buildFilter = (): Filter => {
    const f: Filter[] = [];

    const search = searchParams.get("search");
    if (search) f.push({ company: { contains: search } });

    const origin = searchParams.get("origin");
    if (origin && isGuid(origin)) {
      f.push({
        origin: { id: { eq: { type: "guid", value: origin } } },
      });
    }

    const destination = searchParams.get("destination");
    if (destination && isGuid(destination)) {
      f.push({
        destination: { id: { eq: { type: "guid", value: destination } } },
      });
    }

    return { and: f };
  };

  const load = async (filter: Filter) => {
    setLoading(true);
    const result = await get({
      ...pagination.query,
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
      filter: filter,
    });

    if (result.ok) {
      const page = result.value || [];
      setData(page);
      pagination.onLoaded(page.length, result.total ?? page.length);
    } else message.error(result.message);

    setLoading(false);
  };

  useEffect(() => {
    load(buildFilter());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, pagination.current, pagination.pageSize]);

  const originFilter: FilterItem = {
    name: "Origin",
    fetchOptions: cityOptions,
    search: true,
    styles: { width: "150px" },
  };

  const destinationFilter: FilterItem = {
    name: "Destination",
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
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onChange: pagination.onChange,
        }}
        content={(value: Flight) => {
          const places = [
            <div onClick={() => setSelectedCity(value.origin)}>
              <ShowMiniCity city={value.origin} ribbon="Origin" />
            </div>,
            <div onClick={() => setSelectedCity(value.destination)}>
              <ShowMiniCity city={value.destination} ribbon="Destination" />
            </div>,
          ];

          return <SlideCard data={places} size="4" />;
        }}
        actions={(value: Flight) => [
          <Tooltip title="Show Flight">
            <EyeOutlined
              style={{ fontSize: "20px" }}
              onClick={() => setSelected(value)}
            />
          </Tooltip>,
          <Tooltip title="Show Offers">
          <TagFilled
            onClick={() =>
              navigate(`/offer/flight?flight=${value.id}`)
            }
            style={{ cursor: "pointer" }}
          />
        </Tooltip>,
        ]}
        convert={(value: Flight) => ({
          title: value.company,
          description: `From ${value.origin.name} to ${
            value.destination.name
          }, Duration: ${buildDuration(value)}`,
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
