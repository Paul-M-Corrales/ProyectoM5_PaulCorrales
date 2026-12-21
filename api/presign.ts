import { presignUpload } from "./_lib/presignUpload.js";
import { handler } from "./_lib/http.js";

export const POST = handler(presignUpload);
