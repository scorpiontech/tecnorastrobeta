import { readFileSync } from "node:fs";
import { transpileModule } from "typescript";
import { describe, expect, it } from "vitest";

// Exercise the actual email renderer without loading Deno's SMTP server or sending mail.
const source = readFileSync("supabase/functions/send-pre-cadastro/index.ts", "utf8");
const renderer = source.slice(source.indexOf("const escapeHtml"), source.indexOf("const uploadFile"));
const javascript = transpileModule(renderer, {}).outputText;
const { buildEmailHtml } = new Function(`${javascript}; return { buildEmailHtml };`)();

const customer = {
  plano: "rastreamento-garantido", nomeCompleto: "Cliente de teste", email: "teste@example.com",
  telefone: "91999999999", nomeContatoEmergencia: "Contato de teste", contatoEmergencia: "91988888888",
  vinculoTitular: "outros", cpfCnpj: "00000000000", rg: "123", dataNascimento: "1990-01-01",
  nomeMae: "Nome de teste", cep: "00000000", endereco: "Rua de teste", numeroCasa: "1",
  bairro: "Centro", cidade: "Castanhal", estado: "PA", diaVencimento: "05",
  vendedor: "Alex Coutinho", veioPorIndicacao: "nao",
};

describe("Rastreamento Garantido nos e-mails", () => {
  it.each([
    ["ate-10000", "10.000", "100"],
    ["ate-20000", "20.000", "110"],
    ["ate-30000", "30.000", "120"],
    ["ate-40000", "40.000", "130"],
  ])("informa a mensalidade do folder para %s", (faixa, limite, preco) => {
    const html = buildEmailHtml({ ...customer, faixaValorVeiculo: faixa }, "");
    expect(html).toContain(`Veículos até R$ ${limite},00 - R$ ${preco},00/mês`);
  });

  it("informa adesão única de R$ 250,00 incluindo instalação e ativação", () => {
    expect(buildEmailHtml({ ...customer, faixaValorVeiculo: "ate-10000" }, ""))
      .toContain("R$ 250,00 (inclui instalação e ativação do programa garantido)");
  });
});