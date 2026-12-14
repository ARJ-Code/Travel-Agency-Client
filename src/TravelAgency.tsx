import { ConfigProvider } from "antd";
import { UserProvider } from "./context/UserProvider";
import TravelAgencyRouter from "./routes/TravelAgencyRouter";
import theme from "./theme";

const TravelAgency = () => {
  return (
    <ConfigProvider theme={theme}>
      <UserProvider>
        <TravelAgencyRouter />
      </UserProvider>
    </ConfigProvider>
  );
};

export default TravelAgency;
