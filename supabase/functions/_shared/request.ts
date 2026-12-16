export class RequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Stop reading before decoding/parsing so chunked requests cannot bypass the limit.
export async function readJsonBody(req: Request, maxBytes: number): Promise<unknown> {
  if (req.method !== "POST") throw new RequestError(405, "Método não permitido.");
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw new RequestError(415, "Envie os dados em formato JSON.");
  }
  const declaredSize = Number(req.headers.get("content-length"));
  if (declaredSize > maxBytes) throw new RequestError(413, "Dados enviados excedem o limite permitido.");
  if (!req.body) throw new RequestError(400, "Dados inválidos.");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new RequestError(413, "Dados enviados excedem o limite permitido.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new RequestError(400, "Dados inválidos.");
  }
}