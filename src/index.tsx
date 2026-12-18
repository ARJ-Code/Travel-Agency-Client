import ReactDOM from "react-dom/client";
import "./i18n";
import "./styles/styles.scss";
import TravelAgency from "./TravelAgency";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(<TravelAgency />);
