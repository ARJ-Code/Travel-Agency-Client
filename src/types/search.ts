export interface SearchResult {
  id: string;
  packageId: string;
  type: "hotel" | "flight" | "excursion" | "package";
  name: string;
  description: string;
  price: number;
  currency: string;
  startDate: string | null;
  endDate: string | null;
  saleUntil: string | null;
  availablePlaces: number;
  imageUrl: string | null;
  agencyId: string;
  agencyName: string;
  likes: number;
  dislikes: number;
}
