import { QueryOptions } from "odata-query";
import { ExcursionOfferType, FlightOfferType, HotelOfferType } from "../../types/offers";
import { Package } from "../../types/packages";

// What the public catalog reads of each offer and package: its cards and its
// detail modal. The catalog pages and the detail of the search share them.

export const hotelOfferQuery: Partial<QueryOptions<HotelOfferType>> = {
  select: [
    "id",
    "availability",
    "reserved",
    "name",
    "description",
    "startDate",
    "endDate",
    "saleUntil",
    "price",
    "currency",
    "agencyId",
  ],
  expand: {
    image: { select: ["id", "name", "url"] },
    hotel: {
      select: ["id", "name", "category"],
      expand: {
        image: { select: ["id", "name", "url"] },

        touristPlace: {
          select: ["name", "description"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
      },
    },
    reactions: { select: ["reactionState", "touristId", "id"] },
    facilities: { select: ["id", "name"] },
  },
};

export const flightOfferQuery: Partial<QueryOptions<FlightOfferType>> = {
  select: [
    "id",
    "availability",
    "reserved",
    "name",
    "description",
    "startDate",
    "endDate",
    "saleUntil",
    "price",
    "currency",
    "agencyId",
  ],
  expand: {
    image: { select: ["id", "name", "url"] },
    flight: {
      select: ["id", "company", "duration"],
      expand: {
        origin: {
          select: ["name", "countryCode"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        destination: {
          select: ["name", "countryCode"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
      },
    },
    reactions: { select: ["reactionState", "touristId", "id"] },
    facilities: { select: ["id", "name"] },
  },
};

export const excursionOfferQuery: Partial<QueryOptions<ExcursionOfferType>> = {
  select: [
    "id",
    "availability",
    "reserved",
    "name",
    "description",
    "startDate",
    "endDate",
    "saleUntil",
    "price",
    "currency",
    "agencyId",
  ],
  expand: {
    image: { select: ["id", "name", "url"] },
    excursion: {
      select: ["id", "name"],
      expand: {
        image: { select: ["id", "name", "url"] },
        places: {
          select: ["id", "name"],
          expand: {
            image: { select: ["id", "name", "url"] },
          },
        },
        activities: {
          select: ["id", "name"],
          expand: {
            image: { select: ["id", "name", "url"] },
          },
        },
        hotels: {
          select: ["id", "name"],
          expand: {
            image: { select: ["id", "name", "url"] },
          },
        },
      },
    },
    reactions: { select: ["reactionState", "touristId", "id"] },
    facilities: { select: ["id", "name"] },
  },
};

export const packageQuery: Partial<QueryOptions<Package>> = {
  select: ["id", "description", "name", "discount", "price", "currency"],
  expand: {
    flightOffers: {
      select: [
        "name",
        "price",
        "currency",
        "startDate",
        "description",
        "endDate",
        "saleUntil",
        "type",
        "availability",
        "reserved",
        "agencyId",
      ],
      expand: {
        image: { select: ["id", "name", "url"] },
        flight: {
          select: ["company", "duration"],
          expand: {
            origin: {
              select: ["name", "countryCode"],
            },
            destination: {
              select: ["name", "countryCode"],
            },
          },
        },
        facilities: { select: ["name"] },
      },
    },
    hotelOffers: {
      select: [
        "name",
        "price",
        "currency",
        "startDate",
        "description",
        "endDate",
        "saleUntil",
        "type",
        "availability",
        "reserved",
        "agencyId",
      ],
      expand: {
        image: { select: ["id", "name", "url"] },
        hotel: {
          select: ["name", "category"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        facilities: { select: ["name"] },
      },
    },
    excursionOffers: {
      select: [
        "name",
        "price",
        "currency",
        "startDate",
        "description",
        "endDate",
        "saleUntil",
        "type",
        "availability",
        "reserved",
        "agencyId",
      ],
      expand: {
        image: { select: ["id", "name", "url"] },
        excursion: {
          select: ["name"],
          expand: {
            hotels: { select: ["id"] },
            image: { select: ["id", "name", "url"] },
          },
        },
        facilities: { select: ["name"] },
      },
    },
  },
};
