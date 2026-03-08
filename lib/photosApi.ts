import { PhotoConfirmResponse, PhotoInitResponse } from "../types/models";
import { apiRequest } from "./http";

export const initPhotoUpload = (token: string, productId: string) =>
  apiRequest<PhotoInitResponse>({
    method: "POST",
    path: `/products/${productId}/photo/init-upload`,
    token,
    body: {},
  });

export const confirmPhotoUpload = (token: string, productId: string, blobName: string) =>
  apiRequest<PhotoConfirmResponse>({
    method: "POST",
    path: `/products/${productId}/photo/confirm`,
    token,
    body: { blobName },
  });
