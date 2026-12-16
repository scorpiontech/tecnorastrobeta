// @vitest-environment node
import { readFileSync } from "node:fs";
import { transpileModule } from "typescript";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { readJsonBody } from "../../supabase/functions/_shared/request";

const source = readFileSync("supabase/functions/send-pre-cadastro/index.ts", "utf8");
const schemas = source.slice(source.indexOf("const arquivoSchema"), source.indexOf("const escapeHtml"));
const { arquivoSchema, preCadastroSchema } = new Function("z",
  `${transpileModule(schemas, {}).outputText}; return { arquivoSchema, preCadastroSchema };`)(z);
const renderer = source.slice(source.indexOf("const escapeHtml"), source.indexOf("const uploadFile"));
const { formatPlano, formatVinculo, formatFaixaValor } = new Function(
  `${transpileModule(renderer, {}).outputText}; return { formatPlano, formatVinculo, formatFaixaValor };`)();
const customer = {
  plano: "rastreamento-garantido", faixaValorVeiculo: "ate-10000", nomeCompleto: "Cliente de teste",
  email: "teste@example.com", telefone: "91999999999", nomeContatoEmergencia: "Contato de teste",
  contatoEmergencia: "91988888888", vinculoTitular: "outros", cpfCnpj: "00000000000", rg: "123",
  dataNascimento: "1990-01-01", nomeMae: "Nome de teste", cep: "00000000", endereco: "Rua de teste",
  numeroCasa: "1", bairro: "Centro", cidade: "Castanhal", estado: "PA", diaVencimento: "05",
  vendedor: "Alex Coutinho", veioPorIndicacao: "nao", aceiteLgpd: true,
};
const jsonRequest = (body: string) => new Request("https://example.com/form", {
  method: "POST", headers: { "Content-Type": "application/json" }, body,
});

describe("Proteção das requisições dos formulários", () => {
  it("aceita JSON dentro do limite", async () => {
    await expect(readJsonBody(jsonRequest('{"name":"Teste"}'), 100)).resolves.toEqual({ name: "Teste" });
  });
  it("recusa métodos diferentes de POST", async () => {
    await expect(readJsonBody(new Request("https://example.com/form"), 100)).rejects.toMatchObject({ status: 405 });
  });
  it("recusa formato diferente de JSON", async () => {
    await expect(readJsonBody(new Request("https://example.com/form", { method: "POST", body: "texto" }), 100))
      .rejects.toMatchObject({ status: 415 });
  });
  it("recusa JSON malformado sem erro interno", async () => {
    await expect(readJsonBody(jsonRequest("{"), 100)).rejects.toMatchObject({ status: 400 });
  });
  it("recusa corpo maior que o limite mesmo sem content-length", async () => {
    await expect(readJsonBody(jsonRequest('"' + "x".repeat(100) + '"'), 50)).rejects.toMatchObject({ status: 413 });
  });
});

describe("Validação do pré-cadastro e e-mails", () => {
  it("aceita o pré-cadastro válido", () => expect(preCadastroSchema.safeParse(customer).success).toBe(true));
  it("recusa planos desconhecidos e HTML no plano", () => {
    expect(preCadastroSchema.safeParse({ ...customer, plano: '<img src=x onerror=alert(1)>' }).success).toBe(false);
  });
  it("exige faixa para Rastreamento Garantido", () => {
    expect(preCadastroSchema.safeParse({ ...customer, faixaValorVeiculo: "" }).success).toBe(false);
  });
  it("exige nome de quem indicou quando sim", () => {
    expect(preCadastroSchema.safeParse({ ...customer, veioPorIndicacao: "sim" }).success).toBe(false);
  });
  it("exige consentimento LGPD", () => {
    expect(preCadastroSchema.safeParse({ ...customer, aceiteLgpd: false }).success).toBe(false);
  });
  it("recusa quebra de linha no nome usado no assunto", () => {
    expect(preCadastroSchema.safeParse({ ...customer, nomeCompleto: "Nome\r\nBcc: teste@example.com" }).success).toBe(false);
  });
  it("recusa dia de vencimento fora das opções", () => {
    expect(preCadastroSchema.safeParse({ ...customer, diaVencimento: "31" }).success).toBe(false);
  });
  it("aceita PDF com assinatura correspondente", () => {
    expect(arquivoSchema.safeParse({ name: "teste.pdf", type: "application/pdf", data: btoa("%PDF-1.7\nteste") }).success).toBe(true);
  });
  it("recusa arquivo disfarçado como PDF", () => {
    expect(arquivoSchema.safeParse({ name: "teste.pdf", type: "application/pdf", data: btoa("<script>alert(1)</script>") }).success).toBe(false);
  });
  it("recusa mais de cinco documentos", () => {
    const file = { name: "teste.pdf", type: "application/pdf", data: btoa("%PDF-1.7\nteste") };
    expect(preCadastroSchema.safeParse({ ...customer, arquivos: Array(6).fill(file) }).success).toBe(false);
  });
  it("escapa HTML mesmo em opções desconhecidas de dados legados", () => {
    for (const format of [formatPlano, formatVinculo, formatFaixaValor]) {
      expect(format("<script>teste</script>")).toBe("&lt;script&gt;teste&lt;/script&gt;");
    }
  });
});