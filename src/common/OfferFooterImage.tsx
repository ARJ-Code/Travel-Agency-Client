import { FC, ReactNode } from "react";
import dayjs from "dayjs";
import { moneyParts } from "./format";
import { OfferDates } from "./offers/functions";
import { useTranslation } from "react-i18next";

export interface OfferFooterImageProps {
  price: number;
  currency: string;
  dates: OfferDates;
  reserveBtn: ReactNode;
}

// the stub of an offer's pass: price, dates and the reserve button
const OfferFooterImage: FC<OfferFooterImageProps> = ({
  price,
  currency,
  dates,
  reserveBtn,
}) => {
  const { t } = useTranslation();
  const money = moneyParts(price, currency);

  return (
    <div className="stub">
      <div className="stub-price">
        <span className="stub-currency">{money.symbol}</span>
        {money.amount}
      </div>
      <dl className="stub-dates">
        {dates.startDate ? (
          <>
            <div>
              <dt>{t("offerStub.from")}</dt>
              <dd>
                {dayjs(dates.startDate).format("DD MMM YY")}
                <span>{dayjs(dates.startDate).format("HH:mm")}</span>
              </dd>
            </div>
            <div>
              <dt>{t("offerStub.to")}</dt>
              <dd>
                {dayjs(dates.endDate).format("DD MMM YY")}
                <span>{dayjs(dates.endDate).format("HH:mm")}</span>
              </dd>
            </div>
          </>
        ) : (
          <div>
            <dt>{t("offerStub.available")}</dt>
            <dd>
              {t("offerStub.anyDay")}
              <span>
                {dates.saleUntil
                  ? t("offerStub.until", {
                      date: dayjs(dates.saleUntil).format("DD MMM YY"),
                    })
                  : t("offerStub.alwaysOnSale")}
              </span>
            </dd>
          </div>
        )}
      </dl>
      {reserveBtn}
    </div>
  );
};

export default OfferFooterImage;
