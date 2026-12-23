import { confirmUpload } from "./_lib/confirmUpload.js";
import { handler } from "./_lib/http.js";

export const POST = handler(confirmUpload);
