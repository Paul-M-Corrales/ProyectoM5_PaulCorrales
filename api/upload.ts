import { rawHandler } from "./_lib/http.js";
import { uploadImage } from "./_lib/uploadImage.js";

export const POST = rawHandler(uploadImage);
