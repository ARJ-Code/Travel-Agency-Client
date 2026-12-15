import { FC } from "react";
import { Button, Result } from "antd";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { AgencyRegistration } from "../../types/agency";
import { formatMoney } from "../../common/format";

// After registering (or resubmitting the documents of) an agency: the
// platform reviews it before its users can log in, and the fee is paid once
// it is approved.
const AgencyPending: FC<{ registration: AgencyRegistration }> = ({ registration }) => {
  const { t } = useTranslation("auth");

  return (
    <Result
      className="agency-pending"
      status="info"
      title={t("agencyPending.title", { name: registration.name })}
      subTitle={
        <>
          <p>{t("agencyPending.review")}</p>
          <p>
            {t("agencyPending.fee", {
              fee: formatMoney(registration.registrationFee, registration.currency),
            })}
          </p>
        </>
      }
      extra={
        <Link to="/auth/login">
          <Button type="primary">{t("agencyPending.toLogin")}</Button>
        </Link>
      }
    />
  );
};

export default AgencyPending;
