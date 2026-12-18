import { UserProvider } from "./context/UserProvider";
import { CartProvider } from "./context/CartProvider";
import { ThemeModeProvider } from "./context/ThemeModeProvider";
import TravelAgencyRouter from "./routes/TravelAgencyRouter";

const TravelAgency = () => {
  return (
    <ThemeModeProvider>
      <UserProvider>
        <CartProvider>
          <TravelAgencyRouter />
        </CartProvider>
      </UserProvider>
    </ThemeModeProvider>
  );
};

export default TravelAgency;
