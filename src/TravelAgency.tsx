import { UserProvider } from "./context/UserProvider";
import { ThemeModeProvider } from "./context/ThemeModeProvider";
import TravelAgencyRouter from "./routes/TravelAgencyRouter";

const TravelAgency = () => {
  return (
    <ThemeModeProvider>
      <UserProvider>
        <TravelAgencyRouter />
      </UserProvider>
    </ThemeModeProvider>
  );
};

export default TravelAgency;
