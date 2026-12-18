export interface ApiResponse<T> {
  ok: boolean;
  message: string;
  value?: T;
  // lists asked with $count=true: the number of elements of every page
  total?: number;
  // validation errors by field path ("email", "userIdentity.name",
  // "userIdentities[0].name"), as the API sends them
  errors?: Record<string, string[]>;
  // the HTTP status of an error, e.g. 403 for a disabled account at the login
  status?: number;
}

// a page of an OData list: $top, $skip and $count=true for the total
export interface PageQuery {
  top: number;
  skip: number;
  count: boolean;
}

export interface Image {
  id: string;
  name: string;
  url: string;
}

export enum HttpMethods {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  DELETE = "DELETE",
}

// a country of ISO 3166-1 (GET /Country); show its name with countryName
export interface Country {
  code: string;
  code3: string;
  nameEn: string;
  nameEs: string;
  currency: string | null;
}
