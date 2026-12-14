import { HttpMethods, Image } from "../types/api";
import { apiNoToken } from "./fetch";

export const upload = () => `${import.meta.env.VITE_API_URL}/image`;

export const getRandomImage = () => {
  return apiNoToken<unknown, Image[]>("image", {}, HttpMethods.GET);
};
