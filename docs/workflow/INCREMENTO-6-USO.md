# Incremento 6 — G9 como autoridade comum

Estado: experimental. A geração usa uma aprovação humana vigente **e** uma base medida nos G4–G8. G9 autoriza propostas P1 explícitas dentro dessa direção; não escolhe a melhor variante nem promove produção.

## Contrato e validade

`src/quality/mechanism-readiness.js` concentra recuperação da base, emissão/resolução de prontidão, geração e seleção. CLI, MCP e API da bancada usam o mesmo serviço. O armazenamento pertence à configuração do host; payloads HTTP/MCP não escolhem diretórios, arquivos de relatório, receipts, renderers ou flags de aprovação.

O recibo G9 vincula:

- escopo, L1 versionado, direção completa, briefing/marca/conteúdo e proposta da base;
- hash do pacote inteiro, incluindo fontes, mídia, CSS e runtime;
- relatório, observações, plano e versão do avaliador/compilador;
- cenários, ambiente observado, Playwright/registro Chromium, plataforma e Node;
- época da aprovação humana atual. Revogar ou aprovar outra revisão invalida a prontidão anterior.

Hashes públicos permitem conferir integridade. Registros assinados no armazenamento local distinguem avaliações produzidas pelo verificador de um JSON `pass` fornecido pelo chamador. Isso pressupõe um host e código confiáveis: **não é uma defesa contra quem pode editar o código e ler a chave local**. A chave e os registros devem permanecer juntos no backup e fora de diretórios servidos.

Cada autorização relê L1, recursos de origem, pacote, relatório e aprovação. Não há cache de `approved`, exceção por L0 ou `skipG9`. A compilação e a escrita do pacote também exigem contexto interno não serializável. A publicação só recebe registro após nova conferência; o preview e a seleção voltam a conferir a validade.

## Recuperar e medir uma base

1. Preparar a direção global com `brief.baseProgram` e `brief.baseVerification`, conforme [incremento 5](INCREMENTO-5-USO.md).
2. Revisar e aprovar localmente a revisão exata:

```powershell
node scripts/art-direction.js approve direction.json contexto-l1 armazenamento
npm run verify:base -- --request verification-request.json --build
```

`buildRecoveryBase` admite uma proposta de base por revisão. Repetir a mesma proposta é idempotente; trocar P1 e chamá-la de “base” é bloqueado. Uma nova base exige nova revisão humana. Após G9, propostas alternativas usam a entrada de variantes.

Um recibo humano histórico continua legível, mas não vira uma aprovação atual automaticamente. Para migrar uma aprovação anterior, a pessoa revisa e confirma a revisão no comando acima; o arquivo histórico permanece imutável. Nenhum recibo real foi migrado por esta implementação.

Para emitir G9, criar `readiness-request.json` com `contextRoot`, `l1Ref`, `directionPath`, `proposal`, `artifactDir` e o `reportPath` retornado pela medição:

```powershell
npm run g9 -- issue readiness-request.json --data-dir armazenamento
```

O comando exige os dados atuais em disco e a atestação do verificador. O relatório de outro artefato, um relatório editado ou um `pass` sem atestação não são aceitos. Avaliações com `browser` injetado para testes não emitem atestação de prontidão.

## Gerar uma proposta

Request comum para CLI, MCP e API:

```json
{
  "clientScope": "projeto-isolado",
  "readinessId": "sha256:<64 caracteres retornados por issue>",
  "proposal": {
    "id": "leitura-ampliada",
    "hypothesis": "Descrever o ganho pretendido e o mecanismo alterado.",
    "values": {
      "<mecanismo>/<regra-P1>": { "value": 36, "unit": "px" }
    }
  }
}
```

O exemplo não define tipografia padrão: chaves, unidades e valores vêm da direção aprovada do projeto. Cada P1 exige escolha explícita; P0 permanece fixo.

| Acesso | Operação |
| --- | --- |
| CLI | `npm run g9 -- generate variant-request.json --data-dir armazenamento` |
| MCP | `get_mechanism_readiness({clientScope})`; `generate_mechanism_variant(request)` |
| API da bancada | `GET /api/v4/mechanisms/readiness?clientScope=...`; `POST /api/v4/mechanisms/variants` |
| Alias da API anterior | `POST /api/v4/section/variants` aceita o mesmo request estrito |
| Biblioteca | `generateVariant({dataDir, ...request})`; `authorizeMechanismVariant` e `buildMechanismVariantSpecs` resolvem a mesma autoridade |

A resposta contém `artifactDigest`, `proposalHash`, `artifactDir`, `renderingStatus: not-evaluated` e `selectionStatus: pending-human`. Não há valores estéticos automáticos nem geração por presets.

Preview dos mesmos bytes, sem injeções ou reparos:

```text
/api/v4/mechanisms/artifacts/<clientScope>/<readinessHex>/<proposalHex>/index.html
```

A rota só serve arquivos presentes no manifesto e revalida G9. Não serve a publicação assinada nem a chave do host. O painel visual legado não foi redesenhado: seus requests de presets/lock antigos ficam bloqueados. O fluxo positivo disponível é CLI, MCP e API/preview da bancada.

## Medição e decisão humana

Medir cada candidato com `verify:base --request candidate-verification-request.json`, **sem `--build`**, apontando para sua proposta e seu pacote. A CLI de seleção recebe o mesmo request de variante mais `reportPath` e `confirmedArtifactDigest`:

```powershell
npm run g9 -- select selection-request.json --data-dir armazenamento
```

A pessoa informa o nome e confirma o digest exato em terminal interativo. A seleção exige G9 atual e G4–G8 do próprio candidato. Não aceita o relatório da base. Automação sem terminal não registra seleção humana. A função de biblioteca é uma operação privilegiada local, assim como `recordMechanismApproval`; não é exposta como ferramenta MCP nem como endpoint de aprovação.

Revogação usa `g9 revoke` com `{clientScope, confirmedRevision}`, também com confirmação interativa. Reaprovar a mesma revisão depois de revogada cria outra época: relatórios/prontidão antigos não voltam a autorizar variantes. Uma aprovação que mude durante a medição bloqueia a atestação.

## Acessos legados e compatibilidade

Schemas DNA-IR, L1, direção e recibo humano mantêm seus formatos. Inspeção, extração e leitura de evidências permanecem disponíveis. A semântica de **geração sem G9 muda intencionalmente**.

Entradas sem consumidores contratados retornam `G9_MECHANISM_MIGRATION_REQUIRED` antes de executar ou escrever o cliente: presets ortogonais/WebGL, crossover/mutações, fábrica/transmutação/slots antigos, compiladores editorial/Edge/Next/H02, fan-out arbitrário, DAGs de geração, scripts de variantes específicos, recompilação/rollback/escolha da bancada antiga e promoção legada. Certificação de cópia de referência no Vault continua distinta; o modo de mutação fica bloqueado. As cinco ferramentas MCP legadas de escrita/compilação também bloqueiam antes de ler o cliente.

Flags H01/H02/H03, `actorRole: human`, HTML fornecido ao lock ou um recibo G9 anexado a renderer não migrado não recuperam essas permissões. G10, revisão perceptual dos candidatos e promoção de produção continuam no roadmap.

## Reproduzir a evidência local

```powershell
npm run gate:readiness
npm run test:fidelity
npm run test:mcp
npm run lint
```

O gate G9 grava `gate-report.json`, saída executável e relatório por cenário em `qa-reports/mechanism-readiness/run-*`. O fixture usa apenas arquivos sintéticos, fonte local e Chromium headless; termina com a aprovação substituída, sem deixar autorização ativa para um cliente real. Testes MCP usam workspace temporário, sem ler clientes nem referências reais.

O aceite mede o domínio declarado do compilador HTML/CSS 2D. Não demonstra cobertura universal, equivalência perceptual, WebGL/shadow DOM/frames ou suporte dos renderers bloqueados. A bateria geral histórica não foi executada; esta rodada usa os gates focados e preserva a restrição de não acessar OP-XY.
