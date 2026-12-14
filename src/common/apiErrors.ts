import { FormInstance, message } from "antd";
import { ApiResponse } from "../types/api";

// "userIdentities[0].name" -> ["userIdentities", 0, "name"], the name of the
// Form.Item that shows the error
export const fieldPath = (key: string) =>
  key
    .split(/[.[\]]/)
    .filter((x) => x !== "")
    .map((x) => (/^\d+$/.test(x) ? Number(x) : x));

// the errors of the API on their fields, and its message
export const showApiErrors = <V,>(
  form: FormInstance<V>,
  response: ApiResponse<unknown>
) => {
  message.error(response.message);
  if (response.errors)
    form.setFields(
      Object.entries(response.errors).map(([key, errors]) => ({
        name: fieldPath(key) as never,
        errors,
      }))
    );
};
