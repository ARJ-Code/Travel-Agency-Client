import { CreditCardOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import SectionLayout from "../../common/SectionLayout";

// The account of the tourist: its data, travelers and payment methods
const AccountLayout = () => {
  const { t } = useTranslation("profile");

  return (
    <div className="account">
      <SectionLayout
        title={t("account.title")}
        links={[
          { to: "/profile", end: true, label: t("account.profile"), icon: <UserOutlined /> },
          { to: "/profile/travelers", label: t("account.travelers"), icon: <TeamOutlined /> },
          {
            to: "/profile/payment-methods",
            label: t("account.paymentMethods"),
            icon: <CreditCardOutlined />,
          },
        ]}
      />
    </div>
  );
};

export default AccountLayout;
