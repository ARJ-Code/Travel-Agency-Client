import { FC, ReactNode, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Button, Card, Empty, Result, Typography } from "antd";
import {
  CompassOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  HomeOutlined,
  MailOutlined,
  PhoneOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { agency } from "../../../api/agency";
import { excursionOffer, flightOffer, hotelOffer } from "../../../api/offers";
import { PublicAgency } from "../../../types/agency";
import { ApiResponse } from "../../../types/api";
import { Offer } from "../../../types/offers";
import { Filter } from "../../../types/odata";
import { MiniEntity, MiniEntityList } from "../../../common/Showcase";
import { availableOfferFilter, onSaleFilter } from "../../../common/offers/functions";
import { formatMoney } from "../../../common/format";
import MySpin from "../../../layout/MySpin";
import { countryName } from "../../../common/countries";

// how many offers of each kind the page shows; the rest are in the catalog
const shown = 6;

type OfferQuery = (query: {
  top: number;
  count: boolean;
  select: string[];
  expand: { image: { select: string[] } };
  filter: { and: Filter[] };
  orderBy: [string, "asc" | "desc"][];
}) => Promise<ApiResponse<Offer[]>>;

const kinds: { key: string; route: string; icon: ReactNode; get: OfferQuery }[] = [
  { key: "hotels", route: "hotel", icon: <HomeOutlined />, get: hotelOffer().get as OfferQuery },
  {
    key: "excursions",
    route: "excursion",
    icon: <CompassOutlined />,
    get: excursionOffer().get as OfferQuery,
  },
  { key: "flights", route: "flight", icon: <SendOutlined />, get: flightOffer().get as OfferQuery },
];

// the offers of a kind of the agency that are on sale, and a link to all of
// them in the catalog
const AgencyOffers: FC<{ agencyId: string; kind: (typeof kinds)[number] }> = ({
  agencyId,
  kind,
}) => {
  const { t } = useTranslation("catalog");
  const [offers, setOffers] = useState<Offer[]>();
  const [total, setTotal] = useState(0);

  useEffect(() => {
    kind
      .get({
        top: shown,
        count: true,
        select: ["id", "name", "price", "currency"],
        expand: { image: { select: ["id", "name", "url"] } },
        filter: {
          and: [
            { agencyId: { eq: { type: "guid", value: agencyId } } },
            onSaleFilter(),
            availableOfferFilter,
          ],
        },
        orderBy: [["name", "asc"]],
      })
      .then((response) => {
        setOffers(response.value ?? []);
        setTotal(response.total ?? response.value?.length ?? 0);
      });
  }, [agencyId, kind]);

  return (
    <Card
      className="agency-page-offers"
      loading={!offers}
      title={
        <span>
          {kind.icon} {t(`agencyPage.${kind.key}`)}
        </span>
      }
      extra={
        total > 0 && (
          <Link to={`/offer/${kind.route}?agency=${agencyId}`}>
            {t("agencyPage.seeAll", { count: total })}
          </Link>
        )
      }
    >
      {offers && offers.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("agencyPage.noOffers")} />
      ) : (
        <MiniEntityList>
          {offers?.map((o) => (
            <MiniEntity
              key={o.id}
              title={o.name}
              subtitle={formatMoney(o.price, o.currency)}
              image={o.image?.url}
            />
          ))}
        </MiniEntityList>
      )}
    </Card>
  );
};

// The public page of an approved agency: who it is, how to contact it and
// the offers it has on sale.
const AgencyPage = () => {
  const { t } = useTranslation("catalog");
  const { id = "" } = useParams();
  const [data, setData] = useState<PublicAgency>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    agency()
      .getPublic(id)
      .then((response) => {
        if (response.ok) setData(response.value);
        else setError(response.message);
      });
  }, [id]);

  if (error)
    return (
      <Result
        status="404"
        title={t("agencyPage.notFound")}
        subTitle={error}
        extra={
          <Link to="/">
            <Button type="primary">{t("agencyPage.home")}</Button>
          </Link>
        }
      />
    );
  if (!data) return <MySpin loading />;

  const contact = [
    { icon: <EnvironmentOutlined />, value: [data.address, countryName(data.countryCode)].filter(Boolean).join(", ") },
    { icon: <PhoneOutlined />, value: <a href={`tel:${data.phone}`}>{data.phone}</a> },
    {
      icon: <MailOutlined />,
      value: <a href={`mailto:${data.contactEmail}`}>{data.contactEmail}</a>,
    },
    ...(data.website
      ? [
          {
            icon: <GlobalOutlined />,
            value: (
              <a href={data.website} target="_blank" rel="noopener noreferrer">
                {data.website}
              </a>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="m-5 agency-page">
      <header className="agency-page-header">
        {data.logoUrl && <img className="agency-page-logo" src={data.logoUrl} alt="" />}
        <div>
          <span className="agency-page-kind">{t("agencyPage.kind")}</span>
          <Typography.Title className="agency-page-title">{data.name}</Typography.Title>
          {data.description && (
            <Typography.Paragraph className="agency-page-description">
              {data.description}
            </Typography.Paragraph>
          )}
          <ul className="agency-page-contact">
            {contact.map((c, i) => (
              <li key={i}>
                {c.icon} {c.value}
              </li>
            ))}
          </ul>
        </div>
      </header>
      <div className="agency-page-sections">
        {kinds.map((kind) => (
          <AgencyOffers key={kind.key} agencyId={data.id} kind={kind} />
        ))}
      </div>
    </div>
  );
};

export default AgencyPage;
