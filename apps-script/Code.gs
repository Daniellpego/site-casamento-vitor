/**
 * Recebe as confirmações de presença do site e grava numa planilha do Google.
 * Instruções de instalação em apps-script/README.md
 */
var ABA = "Confirmações";

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var dados = JSON.parse(e.postData.contents);
    var planilha = SpreadsheetApp.getActiveSpreadsheet();
    var aba = planilha.getSheetByName(ABA) || planilha.insertSheet(ABA);

    if (aba.getLastRow() === 0) {
      aba.appendRow(["Data/hora", "Nome completo", "Telefone", "Vai comparecer?", "Mensagem"]);
      aba.getRange(1, 1, 1, 5).setFontWeight("bold");
      aba.setFrozenRows(1);
    }

    aba.appendRow([
      new Date(),
      limpar(dados.nome),
      limpar(dados.telefone),
      limpar(dados.presenca),
      limpar(dados.mensagem),
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Evita que um texto começando com "=" vire fórmula na planilha
function limpar(v) {
  v = String(v || "").slice(0, 1000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
