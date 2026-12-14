import { FC, ReactNode } from "react";
import dayjs from "dayjs";

export interface OfferFooterImageProps {
  price: number;
  startDate: number;
  endDate: number;
  reserveBtn: ReactNode;
}

// the stub of an offer's pass: price, dates and the reserve button
const OfferFooterImage: FC<OfferFooterImageProps> = ({
  price,
  startDate,
  endDate,
  reserveBtn,
}) => (
  <div className="stub">
    <div className="stub-price">
      <span className="stub-currency">$</span>
      {Number(price).toFixed(2)}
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

export default OfferFooterImage;
