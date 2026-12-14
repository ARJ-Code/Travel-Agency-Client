export interface ApiResponse<T> {
  ok: boolean;
  message: string;
  value?: T;
  // lists asked with $count=true: the number of elements of every page
  total?: number;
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
  DELETE = "DELETE",
}
