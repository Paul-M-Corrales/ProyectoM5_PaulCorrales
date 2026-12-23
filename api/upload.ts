import { handler } from "./_lib/http.js";
import { requestUpload } from "./_lib/uploadImage.js";

export const POST = handler(requestUpload);
