import buildQuery, { QueryOptions } from "odata-query";
import camelcaseKeys from "camelcase-keys";
import { ApiResponse, HttpMethods } from "../types/api";
import { currentLanguage } from "../i18n";

const baseUrl: string | undefined = import.meta.env.VITE_API_URL;

// the API answers its messages in the language of the app
const language = () => ({ "Accept-Language": currentLanguage() });

export const fetchNoToken = (
  endpoint: string,
  data: unknown,
  method: HttpMethods = HttpMethods.GET
): Promise<Response> => {
  const url = `${baseUrl}/${endpoint}`;

  if (method === HttpMethods.GET) {
    return fetch(url, { headers: language() });
  } else {
    return fetch(url, {
      method,
      headers: {
        ...language(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  }
};

export const fetchWithToken = (
  endpoint: string,
  data: unknown,
  method: HttpMethods = HttpMethods.GET
): Promise<Response> => {
  const url = `${baseUrl}/${endpoint}`;

  const token = localStorage.getItem("token") || "";

  if (method === HttpMethods.GET) {
    return fetch(url, {
      method,
      headers: {
        ...language(),
        Authorization: `Bearer ${token}`,
      },
    });
  } else {
    return fetch(url, {
      method,
      headers: {
        ...language(),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  }
};

// Emitted when a call with token gets a 401: the session expired, the token is
// invalid, or the account or its agency was disabled (the reason of the API,
// its detail, is the detail of the event). The token is already removed;
// SessionExpired logs out.
export const SESSION_EXPIRED = "session-expired";

// API 2.0: 2xx is the value itself (204 without body), errors are
// ProblemDetails with the message in detail (or title). Lists asked with
// $count=true bring the total of every page in X-Total-Count.
async function toApiResponse<T>(resp: Response): Promise<ApiResponse<T>> {
  if (resp.ok) {
    const value =
      resp.status === 204
        ? undefined
        : (camelcaseKeys(await resp.json(), { deep: true }) as T);
    const totalHeader = resp.headers.get("X-Total-Count");
    const total = totalHeader === null ? undefined : Number(totalHeader);

    return { ok: true, message: "Ok", value, total };
  }

  const problem = await resp.json().catch(() => null);
  return {
    ok: false,
    status: resp.status,
    message: problem?.detail ?? problem?.title ?? resp.statusText,
    errors: problem?.errors,
  };
}

export async function apiWithToken<T1, T2>(
  endpoint: string,
  data: T1,
  method: HttpMethods = HttpMethods.GET
): Promise<ApiResponse<T2>> {
  try {
    const resp = await fetchWithToken(endpoint, data, method);

    if (resp.status === 401 && localStorage.getItem("token")) {
      const problem = await resp.clone().json().catch(() => null);
      localStorage.removeItem("token");
      window.dispatchEvent(
        new CustomEvent<string | undefined>(SESSION_EXPIRED, { detail: problem?.detail })
      );
    }

    return await toApiResponse<T2>(resp);
  } catch {
    return { ok: false, message: "Connection error" };
  }
}

export async function apiNoToken<T1, T2>(
  endpoint: string,
  data: T1,
  method: HttpMethods = HttpMethods.GET
): Promise<ApiResponse<T2>> {
  try {
    return await toApiResponse<T2>(await fetchNoToken(endpoint, data, method));
  } catch {
    return { ok: false, message: "Connection error" };
  }
}

// multipart/form-data without token (the documents of a registration); the
// browser sets the Content-Type with its boundary
export async function apiFormNoToken<T>(
  endpoint: string,
  data: FormData
): Promise<ApiResponse<T>> {
  try {
    const resp = await fetch(`${baseUrl}/${endpoint}`, {
      method: HttpMethods.POST,
      headers: language(),
      body: data,
    });
    return await toApiResponse<T>(resp);
  } catch {
    return { ok: false, message: "Connection error" };
  }
}

export async function apiOdataNoToken<T>(
  endpoint: string,
  odataQuery: Partial<QueryOptions<T>>
): Promise<ApiResponse<T[]>> {
  const query = buildQuery(odataQuery);

  return await apiNoToken<unknown, T[]>(
    `${endpoint}${query}`,
    {},
    HttpMethods.GET
  );
}

export async function apiOdataWithToken<T>(
  endpoint: string,
  odataQuery: Partial<QueryOptions<T>>
): Promise<ApiResponse<T[]>> {
  const query = buildQuery(odataQuery);

  return await apiWithToken<unknown, T[]>(
    `${endpoint}${query}`,
    {},
    HttpMethods.GET
  );
}

export async function apiSingleOdataNoToken<T>(
  endpoint: string,
  odataQuery: Partial<QueryOptions<T>>
): Promise<ApiResponse<T>> {
  const query = buildQuery(odataQuery);

  return await apiNoToken<unknown, T>(
    `${endpoint}${query}`,
    {},
    HttpMethods.GET
  );
}

export async function apiSingleOdataWithToken<T>(
  endpoint: string,
  odataQuery: Partial<QueryOptions<T>>
): Promise<ApiResponse<T>> {
  const query = buildQuery(odataQuery);

  return await apiWithToken<unknown, T>(
    `${endpoint}${query}`,
    {},
    HttpMethods.GET
  );
}

// the name of a file in Content-Disposition (filename*=UTF-8''... or filename=...)
export const fileNameOf = (disposition: string | null, fallback: string) => {
  if (!disposition) return fallback;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (encoded) return decodeURIComponent(encoded[1].replace(/"/g, ""));
  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain ? plain[1] : fallback;
};

// the browser saves a blob with a temporary link
const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

// Files of the API (receipts and tickets in PDF) need the bearer token, so a
// plain link cannot open them: fetch them as a blob and save them with the name
// the API gives (or fallback). Errors are an ApiResponse as in apiWithToken.
export async function apiDownload(
  endpoint: string,
  fallback: string
): Promise<ApiResponse<void>> {
  try {
    const resp = await fetchWithToken(endpoint, {}, HttpMethods.GET);
    if (!resp.ok) {
      if (resp.status === 401 && localStorage.getItem("token")) {
        const problem = await resp.clone().json().catch(() => null);
        localStorage.removeItem("token");
        window.dispatchEvent(
          new CustomEvent<string | undefined>(SESSION_EXPIRED, { detail: problem?.detail })
        );
      }
      return await toApiResponse<void>(resp);
    }

    saveBlob(await resp.blob(), fileNameOf(resp.headers.get("Content-Disposition"), fallback));
    return { ok: true, message: "Ok" };
  } catch {
    return { ok: false, message: "Connection error" };
  }
}

export type ExportFormat = "csv" | "xlsx";

// "?$filter=...&$orderby=..." + the format of the file
export const exportEndpoint = (endpoint: string, query: string, format: ExportFormat) =>
  `${endpoint}/export${query ? `${query}&` : "?"}format=${format}`;

// Every row of a list that matches the query of its table, as CSV or Excel
// (GET <resource>/export): the API ignores $top and $skip, so the page is not
// passed. Errors (e.g. 400 over the row limit) come as an ApiResponse.
export async function apiExport<T>(
  endpoint: string,
  odataQuery: Partial<QueryOptions<T>>,
  format: ExportFormat
): Promise<ApiResponse<void>> {
  const query = { ...odataQuery };
  delete query.top;
  delete query.skip;
  delete query.count;
  return apiDownload(exportEndpoint(endpoint, buildQuery(query), format), `${endpoint}.${format}`);
}
