import { changeStatus } from "./_lib/changeStatus.js";
import { handler } from "./_lib/http.js";

export const POST = handler(changeStatus);
