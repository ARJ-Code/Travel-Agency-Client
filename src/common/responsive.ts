import { useMediaQuery } from "react-responsive";

// phones and small tablets; the @media (max-width: 768px) of the styles match it
export const MOBILE_QUERY = "(max-width: 768px)";

export const useIsMobile = () => useMediaQuery({ query: MOBILE_QUERY });
