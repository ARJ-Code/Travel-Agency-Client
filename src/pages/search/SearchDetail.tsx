import { useEffect, useState } from "react";
import { message } from "antd";
import { useTranslation } from "react-i18next";
import { excursionOffer, flightOffer, hotelOffer, packageOffer } from "../../api/offers";
import {
  excursionOfferQuery,
  flightOfferQuery,
  hotelOfferQuery,
  packageQuery,
} from "../../common/offers/queries";
import { ApiResponse } from "../../types/api";
import { ExcursionOfferType, FlightOfferType, HotelOfferType } from "../../types/offers";
import { Package } from "../../types/packages";
import { SearchResult } from "../../types/search";
import ShowExcursionOffer from "../show/offers/ShowExcursionOffer";
import ShowFlightOffer from "../show/offers/ShowFlightOffer";
import ShowHotelOffer from "../show/offers/ShowHotelOffer";
import ShowPackage from "../show/offers/ShowPackage";

type Detail =
  | { type: "hotel"; value: HotelOfferType }
  | { type: "flight"; value: FlightOfferType }
  | { type: "excursion"; value: ExcursionOfferType }
  | { type: "package"; value: Package };

const byId = (id: string) => ({ filter: { id: { eq: { type: "guid", value: id } } } });

// the whole offer or package of a result, read as its catalog page reads it
const load = async (item: SearchResult): Promise<ApiResponse<Detail | undefined>> => {
  const first = <T,>(response: ApiResponse<T[]>, detail: (value: T) => Detail) => ({
    ...response,
    value: response.value?.[0] ? detail(response.value[0]) : undefined,
  });
  switch (item.type) {
    case "hotel":
      return first(await hotelOffer().get({ ...hotelOfferQuery, ...byId(item.id) }),
        (value) => ({ type: "hotel", value }));
    case "flight":
      return first(await flightOffer().get({ ...flightOfferQuery, ...byId(item.id) }),
        (value) => ({ type: "flight", value }));
    case "excursion":
      return first(await excursionOffer().get({ ...excursionOfferQuery, ...byId(item.id) }),
        (value) => ({ type: "excursion", value }));
    case "package":
      return first(await packageOffer().get({ ...packageQuery, ...byId(item.id) }),
        (value) => ({ type: "package", value }));
  }
};

// The detail modal of a search result: the same one as in the catalog
export default function SearchDetail({ item, onClose }: { item: SearchResult; onClose: () => void }) {
  const { t } = useTranslation("search");
  const [detail, setDetail] = useState<Detail>();

  useEffect(() => {
    let current = true;
    load(item).then((response) => {
      if (!current) return;
      if (response.ok && response.value) setDetail(response.value);
      else {
        message.error(response.ok ? t("unavailable") : response.message);
        onClose();
      }
    });
    return () => {
      current = false;
    };
    // a new item mounts a new detail (the key of the caller)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  switch (detail?.type) {
    case "hotel":
      return <ShowHotelOffer open hoteloffer={detail.value} onOk={onClose} />;
    case "flight":
      return <ShowFlightOffer open flightOffer={detail.value} onOk={onClose} />;
    case "excursion":
      return <ShowExcursionOffer open excursionOffer={detail.value} onOk={onClose} />;
    case "package":
      return <ShowPackage open packageOffer={detail.value} onOk={onClose} />;
    default:
      return null;
  }
}
