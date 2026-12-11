// Private payments log. See lib/pagos.js.
import { handlePagos } from '../lib/pagos.js';

export function GET(request) {
  return handlePagos(request);
}

export function POST(request) {
  return handlePagos(request);
}
