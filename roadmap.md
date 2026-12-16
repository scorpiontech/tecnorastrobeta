# Revisão de segurança e funcionamento

- [x] Verificar alertas básicos e ativar proteção contra senhas vazadas.
- [x] Verificar privacidade dos documentos e atualizar bibliotecas com correções disponíveis.
- [x] Reforçar validação dos formulários, documentos, limites de envio e conteúdo dos e-mails.
- [x] Testar e disponibilizar as correções no Lovable Cloud: 22 testes aprovados, sete páginas verificadas e entradas inválidas recusadas nos dois serviços publicados.
- [x] Análise aprofundada concluída: corrigidas inserção de conteúdo indevido em e-mails e exposição de endereço nos registros.

## Atualização do domínio próprio

- [x] Identificar a hospedagem: tecnorastro.net.br responde por servidor Nginx externo e não está conectado à publicação Lovable.
- [x] Conferir no navegador: página do Garantido, página de planos, FAQ e pré-cadastro externos ainda exibem R$90–120/mês e adesão de R$150; o código salvo já contém R$100–130 e adesão de R$250.
- [x] Corrigir a implantação externa: o git pull era abortado por alteração local em package.json; o usuário refez o deploy no servidor e tecnorastro.net.br passou a exibir R$100–130/mês e adesão de R$250 no FAQ e no pré-cadastro.