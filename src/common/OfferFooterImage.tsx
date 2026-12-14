import { FC, ReactNode } from "react";
import dayjs from "dayjs";
import { moneyParts } from "./format";

export interface OfferFooterImageProps {
  price: number;
  currency: string;
  startDate: number;
  endDate: number;
  reserveBtn: ReactNode;
}

// the stub of an offer's pass: price, dates and the reserve button
const OfferFooterImage: FC<OfferFooterImageProps> = ({
  price,
  currency,
  startDate,
  endDate,
  reserveBtn,
}) => {
  const money = moneyParts(price, currency);

  return (
    <div className="stub">
      <div className="stub-price">
        <span className="stub-currency">{money.symbol}</span>
        {money.amount}
      </div>
      <dl className="stub-dates">
        <div>
          <dt>From</dt>
          <dd>
            {dayjs(startDate).format("DD MMM YY")}
            <span>{dayjs(startDate).format("HH:mm")}</span>
          </dd>
        </div>
        <div>
          <dt>To</dt>
          <dd>
            {dayjs(endDate).format("DD MMM YY")}
            <span>{dayjs(endDate).format("HH:mm")}</span>
          </dd>
        </div>
      </dl>
      {reserveBtn}
    </div>
  );
};

export default OfferFooterImage;
