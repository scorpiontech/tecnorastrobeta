import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { z } from "npm:zod@4.6.6";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { readJsonBody, RequestError } from "../_shared/request.ts";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100).regex(/^[^\r\n\u0000]+$/),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(8).max(20),
  message: z.string().trim().min(5).max(2000),
});

// Função para escapar HTML e garantir texto puro
const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawData = await readJsonBody(req, 16_384);
    const data = contactSchema.parse(rawData);
    
    const smtpHost = Deno.env.get("SMTP_HOST");
    const smtpPort = parseInt(Deno.env.get("SMTP_PORT") || "587");
    const smtpUser = Deno.env.get("SMTP_USER");
    const smtpPassword = Deno.env.get("SMTP_PASSWORD");

    if (!smtpHost || !smtpUser || !smtpPassword) {
      throw new Error("SMTP credentials not configured");
    }

    const client = new SMTPClient({
      connection: {
        hostname: smtpHost,
        port: smtpPort,
        tls: true,
        auth: {
          username: smtpUser,
          password: smtpPassword,
        },
      },
    });

    const htmlBody = `
      <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            Nova Solicitação de Orçamento
          </h2>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #555; margin-top: 0;">Dados do Contato</h3>
            <p><strong>Nome:</strong> ${escapeHtml(data.name)}</p>
            <p><strong>E-mail:</strong> ${escapeHtml(data.email)}</p>
            <p><strong>Telefone:</strong> ${escapeHtml(data.phone)}</p>
          </div>

          <div style="background: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #555; margin-top: 0;">Mensagem</h3>
            <p style="white-space: pre-wrap;">${escapeHtml(data.message)}</p>
          </div>

          <p style="color: #888; font-size: 12px; margin-top: 30px;">
            Esta mensagem foi enviada através do formulário de contato do site TecnoRastro.
          </p>
        </body>
      </html>
    `;

    await client.send({
      from: smtpUser,
      to: "contato@tecnorastro.net.br",
      subject: `Solicitação de Orçamento - ${data.name}`,
      html: htmlBody,
    });

    await client.close();

    console.log("Email sent successfully to contato@tecnorastro.net.br");

    return new Response(
      JSON.stringify({ success: true, message: "Email enviado com sucesso" }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    console.error("Contact request failed", error instanceof RequestError ? error.status : error instanceof z.ZodError ? "validation" : "delivery");
    if (error instanceof RequestError) {
      return new Response(JSON.stringify({ success: false, error: error.message }), {
        status: error.status, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify({ success: false, error: "Dados inválidos." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    return new Response(
      JSON.stringify({ success: false, error: "Não foi possível processar sua solicitação. Tente novamente mais tarde." }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
