/**
 * BACKEND - GOOGLE APPS SCRIPT
 * INSTRUCTIONS:
 * 1. Go to Google Sheets -> Extensions -> Apps Script
 * 2. Delete all existing code in Code.gs and paste this file's content.
 * 3. Create two sheets dynamically named "Usuarios" (Column A: username, Column B: password, Column C: role)
 *    and "Processos" (Columns: ID, Data Envio, Numero PA, Apenso, Apensos Detalhes, Enviado Para, Status, Data Retorno, Quem Devolveu, Destino, Observacao, Registrado Por, Timestamp).
 *    (Actually the script generates the headers automatically on first run!)
 * 4. Click Deploy -> New Deployment -> Select "Web app".
 * 5. Execute as: "Me"
 * 6. Who has access: "Anyone"
 * 7. Copy the WEB APP URL and paste it in app.js on the frontend.
 */

// Handles GET requests (optional, useful for quick health check)
function doGet(e) {
  return ContentService.createTextOutput("Servidor ON - Sistema de Controle de Processos (SysPA)").setMimeType(ContentService.MimeType.TEXT);
}

// Handles POST requests from the Frontend
function doPost(e) {
  // CORS Headers are managed by Google Apps Script web app configuration inherently.
  // We parse the JSON body
  var result = { success: false, message: "Ação desconhecida" };
  
  try {
    var payload;
    // We expect the frontend to send data as application/x-www-form-urlencoded
    // so the JSON string will be inside the 'data' parameter.
    if (e.parameter && e.parameter.data) {
      payload = JSON.parse(e.parameter.data);
    } else if (e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else {
      throw new Error("Nenhum dado recebido no formato esperado.");
    }
    
    setupSheetsIfNotExist();

    var action = payload.action;

    if (action === 'login') {
      result = handleLogin(payload);
    } 
    else if (action === 'inserir') {
      result = handleInsert(payload);
    } 
    else if (action === 'consultar') {
      result = handleConsult();
    } 
    else if (action === 'darBaixa') {
      result = handleBaixa(payload);
    }
    else if (action === 'mudarSenha') {
      result = handleMudarSenha(payload);
    }
    else if (action === 'criarUsuario') {
      result = handleCriarUsuario(payload);
    }
    else if (action === 'listarUsuarios') {
      result = handleListarUsuarios();
    }
    else if (action === 'excluirUsuario') {
      result = handleExcluirUsuario(payload);
    }
    else if (action === 'alterarPapel') {
      result = handleAlterarPapel(payload);
    }
    else if (action === 'editarObservacoes') {
      result = handleEditarObservacoes(payload);
    }
    else if (action === 'editarPA') {
      result = handleEditarPA(payload);
    }

  } catch (err) {
    result.success = false;
    result.message = err.toString();
  }

  // Return standard JSON
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// --- SHEET SETUP ---
function setupSheetsIfNotExist() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Sheet Processos
  var sheetPA = ss.getSheetByName("Processos");
  if (!sheetPA) {
    sheetPA = ss.insertSheet("Processos");
    var headers = ["Timestamp", "Data Envio", "Numero PA", "Possui Apenso", "Detalhes Apenso", "Enviado Para", "Status", "Data Retorno", "Quem Devolveu", "Destino", "Observacao", "Registrado Por", "Observacao Insercao"];
    sheetPA.appendRow(headers);
    sheetPA.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e2e8f0");
  }
  
  // Sheet Usuarios
  var sheetUsr = ss.getSheetByName("Usuarios");
  if (!sheetUsr) {
    sheetUsr = ss.insertSheet("Usuarios");
    sheetUsr.appendRow(["Usuário", "Senha", "Papel"]);
    sheetUsr.appendRow(["admin", "admin123", "administrador"]); // Default user
    sheetUsr.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground("#e2e8f0");
  }
}

// --- ACTIONS HANDLERS ---
function handleLogin(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  var payloadUsername = String(payload.username).toLowerCase();
  var password = payload.password;

  // Start from 1 to skip headers
  for (var i = 1; i < data.length; i++) {
    var storedUser = String(data[i][0]).toLowerCase();
    if (storedUser == payloadUsername && data[i][1] == password) {
      return { 
        success: true, 
        user: { username: data[i][0], role: data[i][2] },
        message: "Login successful"
      };
    }
  }
  return { success: false, message: "Usuário ou senha inválidos" };
}

function handleInsert(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  
  var timestamp = new Date();
  
  // Columns: Timestamp, Data Envio, Numero PA, Possui Apenso, Detalh Apenso, Enviado Para, Status, Data Retorno, Quem Devolveu, Destino, Observacao, Registrado Por
  var rowData = [
    timestamp,
    payload.dataEnvio,
    "'" + payload.numPA,
    payload.possuiApenso,
    payload.apensos,
    payload.enviadoPara,
    payload.status, // "Em Andamento"
    "", // Data Retorno
    "", // Quem devolveu
    "", // Destino
    "", // Observacao
    payload.registradoPor,
    payload.observacao || "" // Observacao Insercao
  ];
  
  sheet.appendRow(rowData);
  
  // Invalidate server cache on write
  try { CacheService.getScriptCache().remove('processos_v1'); } catch(e) {}
  
  return { success: true, message: "Processo registrado com sucesso" };
}

function handleConsult() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('processos_v1');
  if (cached) {
    return JSON.parse(cached);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  var data = sheet.getDataRange().getValues();
  
  var processos = [];
  
  // Skip header, loop backwards to show newest first
  for (var i = data.length - 1; i > 0; i--) {
    var row = data[i];
    if (!row[2]) continue; // Skip rows without PA number
    var numPaStr = String(row[2]);
    if (numPaStr.startsWith("'")) numPaStr = numPaStr.substring(1);
    var rowNum = i + 1;
    processos.push({
      id: "row_" + rowNum,
      rowIndex: rowNum,
      dataEnvio: row[1],
      numPA: numPaStr,
      possuiApenso: row[3],
      apensos: row[4],
      enviadoPara: row[5],
      status: row[6],
      dataRetorno: row[7],
      quemDevolveu: row[8],
      destino: row[9],
      observacao: row[10],
      observacaoInsercao: row[12]
    });
  }
  
  var result = { success: true, data: processos };
  // Cache for 2 minutes (120 seconds)
  try { cache.put('processos_v1', JSON.stringify(result), 120); } catch(e) {}
  return result;
}

function handleBaixa(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  var data = sheet.getDataRange().getValues();
  
  var numPA = payload.numPA;
  var updated = false;
  
  // 1. Try by rowIndex first if provided
  if (payload.rowIndex) {
    var rowNum = parseInt(payload.rowIndex, 10);
    if (rowNum > 1 && rowNum <= data.length) {
      if (data[rowNum - 1][6] == "Em Andamento") {
        sheet.getRange(rowNum, 7).setValue(payload.novoStatus);      // Status
        sheet.getRange(rowNum, 8).setValue(payload.dataRetorno);     // Data Retorno
        sheet.getRange(rowNum, 9).setValue(payload.quemDevolveu);    // Quem Devolveu
        sheet.getRange(rowNum, 10).setValue(payload.destino);        // Destino
        sheet.getRange(rowNum, 11).setValue(payload.obs);            // Observacao
        updated = true;
      }
    }
  }

  // 2. Fallback: Find the PA row
  if (!updated) {
    for (var i = 1; i < data.length; i++) {
      var sheetNumPA = String(data[i][2]).trim();
      if (sheetNumPA.startsWith("'")) sheetNumPA = sheetNumPA.substring(1);
      
      if (sheetNumPA == numPA && data[i][6] == "Em Andamento") {
        var rowNum = i + 1;
        sheet.getRange(rowNum, 7).setValue(payload.novoStatus);      // Status
        sheet.getRange(rowNum, 8).setValue(payload.dataRetorno);     // Data Retorno
        sheet.getRange(rowNum, 9).setValue(payload.quemDevolveu);    // Quem Devolveu
        sheet.getRange(rowNum, 10).setValue(payload.destino);        // Destino
        sheet.getRange(rowNum, 11).setValue(payload.obs);            // Observacao
        updated = true;
        break;
      }
    }
  }
  
  if (updated) {
    // Invalidate server cache on write
    try { CacheService.getScriptCache().remove('processos_v1'); } catch(e) {}
    return { success: true, message: "Processo baixado com sucesso" };
  } else {
    return { success: false, message: "Processo não encontrado ou já finalizado." };
  }
}

function handleMudarSenha(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  var username = String(payload.username).toLowerCase();
  var senhaAtual = payload.senhaAtual;
  var novaSenha = payload.novaSenha;
  
  for (var i = 1; i < data.length; i++) {
    var storedUser = String(data[i][0]).toLowerCase();
    if (storedUser == username && data[i][1] == senhaAtual) {
      // Row is i + 1 in the sheet
      sheet.getRange(i + 1, 2).setValue(novaSenha); 
      return { success: true, message: "Senha alterada com sucesso" };
    }
  }
  
  return { success: false, message: "Senha atual incorreta" };
}

function handleCriarUsuario(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  // Enforce lowercase upon creation too!
  var novoUsuario = String(payload.novoUsuario).toLowerCase();
  var novaSenha = payload.novaSenha;
  var papel = payload.papel; // administrador, usuario
  
  // Check if username already exists
  for (var i = 1; i < data.length; i++) {
    var storedUser = String(data[i][0]).toLowerCase();
    if (storedUser == novoUsuario) {
      return { success: false, message: "Nome de usuário já existe" };
    }
  }
  
  sheet.appendRow([novoUsuario, novaSenha, papel]);
  return { success: true, message: "Usuário criado com sucesso" };
}

function handleListarUsuarios() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  var usuarios = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0]) continue;
    usuarios.push({
      username: row[0],
      role: row[2]
    });
  }
  
  return { success: true, data: usuarios };
}

function handleExcluirUsuario(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  var usernameToExcluir = String(payload.username).toLowerCase();
  
  if (usernameToExcluir === 'admin') {
    return { success: false, message: "Não é permitido excluir o administrador principal." };
  }
  
  var deleted = false;
  for (var i = data.length - 1; i >= 1; i--) {
    var storedUser = String(data[i][0]).toLowerCase();
    if (storedUser === usernameToExcluir) {
      sheet.deleteRow(i + 1);
      deleted = true;
      break; 
    }
  }
  
  if (deleted) {
    return { success: true, message: "Usuário excluído com sucesso." };
  } else {
    return { success: false, message: "Usuário não encontrado." };
  }
}

function handleAlterarPapel(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Usuarios");
  var data = sheet.getDataRange().getValues();
  
  var usernameToAlter = String(payload.username).toLowerCase();
  var novoPapel = payload.novoPapel;
  
  if (usernameToAlter === 'admin') {
    return { success: false, message: "Não é permitido alterar o papel do administrador principal." };
  }
  
  var updated = false;
  for (var i = 1; i < data.length; i++) {
    var storedUser = String(data[i][0]).toLowerCase();
    if (storedUser === usernameToAlter) {
      sheet.getRange(i + 1, 3).setValue(novoPapel);
      updated = true;
      break; 
    }
  }
  
  if (updated) {
    return { success: true, message: "Perfil alterado com sucesso." };
  } else {
    return { success: false, message: "Usuário não encontrado." };
  }
}

function handleEditarObservacoes(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  
  // Assegura que a planilha possui pelo menos 13 colunas
  var maxCols = sheet.getMaxColumns();
  if (maxCols < 13) {
    sheet.insertColumnsAfter(maxCols, 13 - maxCols);
  }
  
  var data = sheet.getDataRange().getValues();
  
  var numPA = String(payload.numPA).trim();
  if (numPA.startsWith("'")) numPA = numPA.substring(1);
  var obsInicial = payload.obsInicial;
  var obsFinal = payload.obsFinal;
  var updated = false;
  
  // 1. Try by rowIndex first if provided
  if (payload.rowIndex) {
    var rowNum = parseInt(payload.rowIndex, 10);
    if (rowNum > 1 && rowNum <= data.length) {
      sheet.getRange(rowNum, 11).setValue(obsFinal);
      sheet.getRange(rowNum, 13).setValue(obsInicial);
      updated = true;
    }
  }

  // 2. Fallback: Find by numPA
  if (!updated) {
    for (var i = 1; i < data.length; i++) {
      var sheetNumPA = String(data[i][2]).trim();
      if (sheetNumPA.startsWith("'")) sheetNumPA = sheetNumPA.substring(1);
      if (sheetNumPA === numPA) {
        var rowNum = i + 1;
        sheet.getRange(rowNum, 11).setValue(obsFinal);
        sheet.getRange(rowNum, 13).setValue(obsInicial);
        updated = true;
        break;
      }
    }
  }
  
  if (updated) {
    // Invalidate server cache on write
    try { CacheService.getScriptCache().remove('processos_v1'); } catch(e) {}
    return { success: true, message: "Observações alteradas com sucesso" };
  } else {
    return { success: false, message: "Processo não encontrado" };
  }
}

/**
 * Edita todos os campos de um processo (PA) - somente para administradores.
 * Colunas: Timestamp(1), DataEnvio(2), NumPA(3), PossuiApenso(4), ApensoDesc(5),
 *          EnviadoPara(6), Status(7), DataRetorno(8), QuemDevolveu(9), Destino(10),
 *          Observacao(11), RegistradoPor(12), ObservacaoInsercao(13)
 */
function handleEditarPA(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  
  // Ensure at least 13 columns exist
  var maxCols = sheet.getMaxColumns();
  if (maxCols < 13) {
    sheet.insertColumnsAfter(maxCols, 13 - maxCols);
  }
  
  var data = sheet.getDataRange().getValues();
  
  var numPAOriginal = String(payload.numPAOriginal).trim();
  if (numPAOriginal.startsWith("'")) numPAOriginal = numPAOriginal.substring(1);
  var novoNumPA = String(payload.numPA).trim();
  if (novoNumPA.startsWith("'")) novoNumPA = novoNumPA.substring(1);
  var updated = false;
  
  // 1. Try by rowIndex first if provided
  if (payload.rowIndex) {
    var rowNum = parseInt(payload.rowIndex, 10);
    if (rowNum > 1 && rowNum <= data.length) {
      sheet.getRange(rowNum, 2).setValue(payload.dataEnvio);     // Data Envio
      sheet.getRange(rowNum, 3).setValue("'" + novoNumPA);       // Numero PA
      sheet.getRange(rowNum, 4).setValue(payload.possuiApenso);  // Possui Apenso
      sheet.getRange(rowNum, 5).setValue(payload.apensos);       // Detalhes Apenso
      sheet.getRange(rowNum, 6).setValue(payload.enviadoPara);   // Enviado Para
      sheet.getRange(rowNum, 7).setValue(payload.status);        // Status
      sheet.getRange(rowNum, 11).setValue(payload.obsFinal);     // Observacao Final
      sheet.getRange(rowNum, 13).setValue(payload.obsInicial);   // Observacao Insercao
      updated = true;
    }
  }

  // 2. Fallback: Find by numPAOriginal
  if (!updated) {
    for (var i = 1; i < data.length; i++) {
      var sheetNumPA = String(data[i][2]).trim();
      if (sheetNumPA.startsWith("'")) sheetNumPA = sheetNumPA.substring(1);
      if (sheetNumPA === numPAOriginal) {
        var rowNum = i + 1;
        sheet.getRange(rowNum, 2).setValue(payload.dataEnvio);     // Data Envio
        sheet.getRange(rowNum, 3).setValue("'" + novoNumPA);       // Numero PA
        sheet.getRange(rowNum, 4).setValue(payload.possuiApenso);  // Possui Apenso
        sheet.getRange(rowNum, 5).setValue(payload.apensos);       // Detalhes Apenso
        sheet.getRange(rowNum, 6).setValue(payload.enviadoPara);   // Enviado Para
        sheet.getRange(rowNum, 7).setValue(payload.status);        // Status
        sheet.getRange(rowNum, 11).setValue(payload.obsFinal);     // Observacao Final
        sheet.getRange(rowNum, 13).setValue(payload.obsInicial);   // Observacao Insercao
        updated = true;
        break;
      }
    }
  }
  
  if (updated) {
    // Invalidate server cache on write
    try { CacheService.getScriptCache().remove('processos_v1'); } catch(e) {}
    return { success: true, message: "Processo atualizado com sucesso" };
  } else {
    return { success: false, message: "Processo não encontrado" };
  }
}

