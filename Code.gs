/**
 * BACKEND - GOOGLE APPS SCRIPT
 * INSTRUCTIONS:
 * 1. Go to Google Sheets -> Extensions -> Apps Script
 * 2. Delete all existing code in Code.gs and paste this file's content.
 * 3. Create two sheets dynamically named "Usuarios" (Column A: username, Column B: password, Column C: role)
 *    and "Processos" (Columns: Timestamp, Data Envio, Numero PA, Possui Apenso, Detalhes Apenso, Enviado Para, Status, Data Retorno, Quem Devolveu, Destino, Observacao, Registrado Por, Observacao Insercao, Baixado Por).
 *    (Actually the script generates the headers automatically on first run!)
 * 4. Click Deploy -> New Deployment -> Select "Web app".
 * 5. Execute as: "Me"
 * 6. Who has access: "Anyone"
 * 7. Copy the WEB APP URL and paste it in app.js on the frontend.
 */

var PROCESSOS_CACHE_KEY = 'processos_v3';

// --- DATE NORMALIZATION HELPERS ---
var SHEETS_EPOCH_JDN_ = 2415019; // 1899-12-30

function isValidCalendarDate_(year, month, day) {
  if (typeof year !== 'number' || typeof month !== 'number' || typeof day !== 'number') return false;
  if (isNaN(year) || isNaN(month) || isNaN(day)) return false;
  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  var d = new Date(year, month - 1, day);
  return d.getFullYear() === year && (d.getMonth() + 1) === month && d.getDate() === day;
}

function gregorianToJDN_(year, month, day) {
  var a = Math.floor((14 - month) / 12);
  var y = year + 4800 - a;
  var m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function parseCompactDDMMYYYY_(digitsStr) {
  var s = String(digitsStr).trim();
  if (!/^\d{7,8}$/.test(s)) return null;
  var padded = s.length === 7 ? '0' + s : s;
  var day = parseInt(padded.slice(0, 2), 10);
  var month = parseInt(padded.slice(2, 4), 10);
  var year = parseInt(padded.slice(4, 8), 10);
  return isValidCalendarDate_(year, month, day) ? { year: year, month: month, day: day } : null;
}

function decodeSheetsCorruptedDate_(dateOrIsoStr) {
  var serial = null;
  if (dateOrIsoStr instanceof Date) {
    if (isNaN(dateOrIsoStr.getTime()) || dateOrIsoStr.getUTCFullYear() <= 2100) return null;
    serial = Math.round((dateOrIsoStr.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
  } else {
    var str = String(dateOrIsoStr).trim();
    var match = str.match(/^\+(\d{6})-(\d{2})-(\d{2})/);
    if (!match) return null;
    if (str.indexOf('T') !== -1) {
      var parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        serial = Math.round((parsed.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
      }
    }
    if (serial === null) {
      var y = parseInt(match[1], 10);
      var m = parseInt(match[2], 10);
      var d = parseInt(match[3], 10);
      serial = gregorianToJDN_(y, m, d) - SHEETS_EPOCH_JDN_;
    }
  }
  if (serial === null || isNaN(serial) || serial <= 0) return null;
  return parseCompactDDMMYYYY_(String(serial));
}

function parseDateParts_(val, tz) {
  if (val === null || val === undefined || val === '') return null;
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return null;
    var utcYear = val.getUTCFullYear();
    if (utcYear > 2100) {
      return decodeSheetsCorruptedDate_(val);
    }
    if (utcYear < 1999) {
      return null;
    }
    var isoFromDate;
    if (typeof Utilities !== 'undefined' && tz) {
      isoFromDate = Utilities.formatDate(val, tz, 'yyyy-MM-dd');
    } else {
      var yy = val.getFullYear();
      var mm = ('0' + (val.getMonth() + 1)).slice(-2);
      var dd = ('0' + val.getDate()).slice(-2);
      isoFromDate = yy + '-' + mm + '-' + dd;
    }
    var dm = isoFromDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dm) {
      var y = parseInt(dm[1], 10);
      var m = parseInt(dm[2], 10);
      var d = parseInt(dm[3], 10);
      return isValidCalendarDate_(y, m, d) ? { year: y, month: m, day: d } : null;
    }
    return null;
  }

  var str = String(val).trim();
  if (!str) return null;

  if (/^\+(\d{6})-(\d{2})-(\d{2})/.test(str)) {
    return decodeSheetsCorruptedDate_(str);
  }

  var isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/);
  if (isoMatch) {
    var y = parseInt(isoMatch[1], 10);
    var m = parseInt(isoMatch[2], 10);
    var d = parseInt(isoMatch[3], 10);
    return isValidCalendarDate_(y, m, d) ? { year: y, month: m, day: d } : null;
  }

  var brMatch = str.match(/^[\s.]*(\d{1,2})\/+(\d{1,2})\/+(\d{4})[\s/]*$/);
  if (brMatch) {
    var d = parseInt(brMatch[1], 10);
    var m = parseInt(brMatch[2], 10);
    var y = parseInt(brMatch[3], 10);
    return isValidCalendarDate_(y, m, d) ? { year: y, month: m, day: d } : null;
  }

  var partialSlash1 = str.match(/^(\d{2})(\d{2})\/(\d{4})$/);
  if (partialSlash1) {
    var d = parseInt(partialSlash1[1], 10);
    var m = parseInt(partialSlash1[2], 10);
    var y = parseInt(partialSlash1[3], 10);
    return isValidCalendarDate_(y, m, d) ? { year: y, month: m, day: d } : null;
  }

  var partialSlash2 = str.match(/^(\d{2})\/(\d{2})(\d{4})$/);
  if (partialSlash2) {
    var d = parseInt(partialSlash2[1], 10);
    var m = parseInt(partialSlash2[2], 10);
    var y = parseInt(partialSlash2[3], 10);
    return isValidCalendarDate_(y, m, d) ? { year: y, month: m, day: d } : null;
  }

  if (/^\d{7,8}$/.test(str)) {
    return parseCompactDDMMYYYY_(str);
  }

  return null;
}

function normalizeDateToISO_(val, tz) {
  var parts = parseDateParts_(val, tz);
  if (!parts) return null;
  var mm = ('0' + parts.month).slice(-2);
  var dd = ('0' + parts.day).slice(-2);
  return parts.year + '-' + mm + '-' + dd;
}

function normalizeDateToSheetDate_(val, tz) {
  var parts = parseDateParts_(val, tz);
  if (!parts) return null;
  return new Date(parts.year, parts.month - 1, parts.day);
}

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
function ensureProcessosColumns(sheet) {
  var maxCols = sheet.getMaxColumns();
  if (maxCols < 14) {
    sheet.insertColumnsAfter(maxCols, 14 - maxCols);
  }
  var headersRange = sheet.getRange(1, 13, 1, 2).getValues()[0];
  if (!String(headersRange[0] || "").trim()) {
    sheet.getRange(1, 13).setValue("Observacao Insercao").setFontWeight("bold").setBackground("#e2e8f0");
  }
  if (!String(headersRange[1] || "").trim()) {
    sheet.getRange(1, 14).setValue("Baixado Por").setFontWeight("bold").setBackground("#e2e8f0");
  }
}

function setupSheetsIfNotExist() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Sheet Processos
  var sheetPA = ss.getSheetByName("Processos");
  if (!sheetPA) {
    sheetPA = ss.insertSheet("Processos");
    var headers = ["Timestamp", "Data Envio", "Numero PA", "Possui Apenso", "Detalhes Apenso", "Enviado Para", "Status", "Data Retorno", "Quem Devolveu", "Destino", "Observacao", "Registrado Por", "Observacao Insercao", "Baixado Por"];
    sheetPA.appendRow(headers);
    sheetPA.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e2e8f0");
  } else if (sheetPA.getLastColumn() < 14) {
    ensureProcessosColumns(sheetPA);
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
  ensureProcessosColumns(sheet);
  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  
  var timestamp = new Date();
  var normalizedDataEnvio = normalizeDateToSheetDate_(payload.dataEnvio, tz);
  
  // Columns: Timestamp, Data Envio, Numero PA, Possui Apenso, Detalhes Apenso, Enviado Para, Status, Data Retorno, Quem Devolveu, Destino, Observacao, Registrado Por, Observacao Insercao, Baixado Por
  var rowData = [
    timestamp,
    normalizedDataEnvio || payload.dataEnvio,
    "'" + payload.numPA,
    payload.possuiApenso,
    payload.apensos,
    payload.enviadoPara,
    payload.status, // "Em Andamento"
    "", // Data Retorno
    "", // Quem devolveu
    "", // Destino
    "", // Observacao
    payload.registradoPor ? String(payload.registradoPor).trim() : "",
    payload.observacao || "", // Observacao Insercao
    "" // Baixado Por
  ];
  
  sheet.appendRow(rowData);
  if (normalizedDataEnvio) {
    sheet.getRange(sheet.getLastRow(), 2).setNumberFormat("dd/MM/yyyy");
  }
  
  // Invalidate server cache on write
  try { CacheService.getScriptCache().remove(PROCESSOS_CACHE_KEY); } catch(e) {}
  
  return { success: true, message: "Processo registrado com sucesso" };
}

function handleConsult() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get(PROCESSOS_CACHE_KEY);
  if (cached) {
    return JSON.parse(cached);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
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
      dataEnvio: normalizeDateToISO_(row[1], tz) || row[1],
      numPA: numPaStr,
      possuiApenso: row[3],
      apensos: row[4],
      enviadoPara: row[5],
      status: row[6],
      dataRetorno: normalizeDateToISO_(row[7], tz) || row[7],
      quemDevolveu: row[8],
      destino: row[9],
      observacao: row[10],
      registradoPor: row[11] ? String(row[11]).trim() : "",
      observacaoInsercao: row[12],
      baixadoPor: row[13] ? String(row[13]).trim() : ""
    });
  }
  
  var result = { success: true, data: processos };
  // Cache for 2 minutes (120 seconds)
  try { cache.put(PROCESSOS_CACHE_KEY, JSON.stringify(result), 120); } catch(e) {}
  return result;
}

function handleBaixa(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  ensureProcessosColumns(sheet);
  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  var data = sheet.getDataRange().getValues();
  
  var numPA = String(payload.numPA || "").trim();
  if (numPA.startsWith("'")) numPA = numPA.substring(1);
  var baixadoPor = payload.baixadoPor ? String(payload.baixadoPor).trim() : "";
  var normalizedDataRetorno = normalizeDateToSheetDate_(payload.dataRetorno, tz);
  var updated = false;
  
  // 1. Try by rowIndex first if provided
  if (payload.rowIndex) {
    var rowNum = parseInt(payload.rowIndex, 10);
    if (rowNum > 1 && rowNum <= data.length) {
      if (data[rowNum - 1][6] == "Em Andamento") {
        sheet.getRange(rowNum, 7).setValue(payload.novoStatus);      // Status
        var retornoRange = sheet.getRange(rowNum, 8);
        retornoRange.setValue(normalizedDataRetorno || payload.dataRetorno); // Data Retorno
        if (normalizedDataRetorno) retornoRange.setNumberFormat("dd/MM/yyyy");
        sheet.getRange(rowNum, 9).setValue(payload.quemDevolveu);    // Quem Devolveu
        sheet.getRange(rowNum, 10).setValue(payload.destino);        // Destino
        sheet.getRange(rowNum, 11).setValue(payload.obs);            // Observacao
        sheet.getRange(rowNum, 14).setValue(baixadoPor);             // Baixado Por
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
        var retornoRange = sheet.getRange(rowNum, 8);
        retornoRange.setValue(normalizedDataRetorno || payload.dataRetorno); // Data Retorno
        if (normalizedDataRetorno) retornoRange.setNumberFormat("dd/MM/yyyy");
        sheet.getRange(rowNum, 9).setValue(payload.quemDevolveu);    // Quem Devolveu
        sheet.getRange(rowNum, 10).setValue(payload.destino);        // Destino
        sheet.getRange(rowNum, 11).setValue(payload.obs);            // Observacao
        sheet.getRange(rowNum, 14).setValue(baixadoPor);             // Baixado Por
        updated = true;
        break;
      }
    }
  }
  
  if (updated) {
    // Invalidate server cache on write
    try { CacheService.getScriptCache().remove(PROCESSOS_CACHE_KEY); } catch(e) {}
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
  ensureProcessosColumns(sheet);
  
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
    try { CacheService.getScriptCache().remove(PROCESSOS_CACHE_KEY); } catch(e) {}
    return { success: true, message: "Observações alteradas com sucesso" };
  } else {
    return { success: false, message: "Processo não encontrado" };
  }
}

/**
 * Edita todos os campos de um processo (PA) - somente para administradores.
 * Colunas: Timestamp(1), DataEnvio(2), NumPA(3), PossuiApenso(4), ApensoDesc(5),
 *          EnviadoPara(6), Status(7), DataRetorno(8), QuemDevolveu(9), Destino(10),
 *          Observacao(11), RegistradoPor(12), ObservacaoInsercao(13), BaixadoPor(14)
 */
function handleEditarPA(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  ensureProcessosColumns(sheet);
  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  
  var data = sheet.getDataRange().getValues();
  
  var numPAOriginal = String(payload.numPAOriginal).trim();
  if (numPAOriginal.startsWith("'")) numPAOriginal = numPAOriginal.substring(1);
  var novoNumPA = String(payload.numPA).trim();
  if (novoNumPA.startsWith("'")) novoNumPA = novoNumPA.substring(1);
  var normalizedDataEnvio = normalizeDateToSheetDate_(payload.dataEnvio, tz);
  var updated = false;
  
  // 1. Try by rowIndex first if provided
  if (payload.rowIndex) {
    var rowNum = parseInt(payload.rowIndex, 10);
    if (rowNum > 1 && rowNum <= data.length) {
      var envioRange = sheet.getRange(rowNum, 2);
      envioRange.setValue(normalizedDataEnvio || payload.dataEnvio); // Data Envio
      if (normalizedDataEnvio) envioRange.setNumberFormat("dd/MM/yyyy");
      sheet.getRange(rowNum, 3).setValue("'" + novoNumPA);       // Numero PA
      sheet.getRange(rowNum, 4).setValue(payload.possuiApenso);  // Possui Apenso
      sheet.getRange(rowNum, 5).setValue(payload.apensos);       // Detalhes Apenso
      sheet.getRange(rowNum, 6).setValue(payload.enviadoPara);   // Enviado Para
      sheet.getRange(rowNum, 7).setValue(payload.status);        // Status
      sheet.getRange(rowNum, 11).setValue(payload.obsFinal);     // Observacao Final
      sheet.getRange(rowNum, 13).setValue(payload.obsInicial);   // Observacao Insercao
      if (payload.status === "Finalizado") {
        var existingBaixadoPor = data[rowNum - 1][13] ? String(data[rowNum - 1][13]).trim() : "";
        if (!existingBaixadoPor && payload.usuarioAcao) {
          sheet.getRange(rowNum, 14).setValue(String(payload.usuarioAcao).trim());
        }
      }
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
        var envioRange = sheet.getRange(rowNum, 2);
        envioRange.setValue(normalizedDataEnvio || payload.dataEnvio); // Data Envio
        if (normalizedDataEnvio) envioRange.setNumberFormat("dd/MM/yyyy");
        sheet.getRange(rowNum, 3).setValue("'" + novoNumPA);       // Numero PA
        sheet.getRange(rowNum, 4).setValue(payload.possuiApenso);  // Possui Apenso
        sheet.getRange(rowNum, 5).setValue(payload.apensos);       // Detalhes Apenso
        sheet.getRange(rowNum, 6).setValue(payload.enviadoPara);   // Enviado Para
        sheet.getRange(rowNum, 7).setValue(payload.status);        // Status
        sheet.getRange(rowNum, 11).setValue(payload.obsFinal);     // Observacao Final
        sheet.getRange(rowNum, 13).setValue(payload.obsInicial);   // Observacao Insercao
        if (payload.status === "Finalizado") {
          var existingBaixadoPor = data[rowNum - 1][13] ? String(data[rowNum - 1][13]).trim() : "";
          if (!existingBaixadoPor && payload.usuarioAcao) {
            sheet.getRange(rowNum, 14).setValue(String(payload.usuarioAcao).trim());
          }
        }
        updated = true;
        break;
      }
    }
  }
  
  if (updated) {
    // Invalidate server cache on write
    try { CacheService.getScriptCache().remove(PROCESSOS_CACHE_KEY); } catch(e) {}
    return { success: true, message: "Processo atualizado com sucesso" };
  } else {
    return { success: false, message: "Processo não encontrado" };
  }
}

/**
 * Função utilitária de manutenção: percorre a aba "Processos" e corrige
 * células de Data Envio (coluna B) e Data Retorno (coluna H) armazenadas sem
 * barras (ex.: 11032026, 9032026), com barras duplicadas/ausentes ou convertidas
 * pelo Google Sheets em datas futuras (ex.: ano > 2100).
 * Execute manualmente pelo editor do Apps Script quando desejar normalizar a planilha.
 */
function corrigirDatasPlanilha() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Processos");
  if (!sheet) {
    Logger.log("Aba 'Processos' não encontrada.");
    return { corrigidasDataEnvio: 0, corrigidasDataRetorno: 0, totalNaoReconhecidas: 0, naoReconhecidas: [] };
  }

  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  var data = sheet.getDataRange().getValues();
  var alteracoesEnvio = [];
  var alteracoesRetorno = [];
  var naoReconhecidas = [];

  function formatarValorNaoReconhecido(rowNum, colNum, val) {
    if (val instanceof Date) {
      if (isNaN(val.getTime())) {
        try {
          var disp = sheet.getRange(rowNum, colNum).getDisplayValue();
          return disp ? String(disp) : "Data inválida";
        } catch (e) {
          return "Data inválida";
        }
      }
      try {
        return val.toISOString();
      } catch (e) {
        return String(val);
      }
    }
    return String(val);
  }

  function processarCelula(rowNum, colNum, colNome, val, numPA, alteracoes) {
    if (val === null || val === undefined || val === "") return;

    // Preserva datas já válidas (objeto Date entre 2000 e 2100) ou texto já limpo DD/MM/YYYY
    if (val instanceof Date) {
      if (!isNaN(val.getTime()) && val.getUTCFullYear() >= 2000 && val.getUTCFullYear() <= 2100) {
        return;
      }
    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(String(val).trim())) {
      var checkClean = parseDateParts_(val, tz);
      if (checkClean) return;
    }

    var parts = parseDateParts_(val, tz);
    if (parts) {
      alteracoes.push({
        rowNum: rowNum,
        dateVal: new Date(parts.year, parts.month - 1, parts.day)
      });
    } else {
      naoReconhecidas.push({
        linha: rowNum,
        coluna: colNome,
        numPA: numPA,
        valor: formatarValorNaoReconhecido(rowNum, colNum, val)
      });
    }
  }

  function aplicarLotes_(colNum, alteracoes) {
    if (alteracoes.length === 0) return;
    alteracoes.sort(function(a, b) { return a.rowNum - b.rowNum; });

    var startIdx = 0;
    while (startIdx < alteracoes.length) {
      var startRow = alteracoes[startIdx].rowNum;
      var endIdx = startIdx;
      while (endIdx + 1 < alteracoes.length && alteracoes[endIdx + 1].rowNum === alteracoes[endIdx].rowNum + 1) {
        endIdx++;
      }

      var count = endIdx - startIdx + 1;
      var values = [];
      var formats = [];
      for (var k = startIdx; k <= endIdx; k++) {
        values.push([alteracoes[k].dateVal]);
        formats.push(["dd/MM/yyyy"]);
      }

      var range = sheet.getRange(startRow, colNum, count, 1);
      range.setValues(values);
      range.setNumberFormats(formats);

      startIdx = endIdx + 1;
    }
  }

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var rowNum = i + 1;
    var numPA = row[2] ? String(row[2]).replace(/^'/, "").trim() : "";

    processarCelula(rowNum, 2, "Data Envio", row[1], numPA, alteracoesEnvio);
    processarCelula(rowNum, 8, "Data Retorno", row[7], numPA, alteracoesRetorno);
  }

  aplicarLotes_(2, alteracoesEnvio);
  aplicarLotes_(8, alteracoesRetorno);

  var corrigidasDataEnvio = alteracoesEnvio.length;
  var corrigidasDataRetorno = alteracoesRetorno.length;

  try { CacheService.getScriptCache().remove(PROCESSOS_CACHE_KEY); } catch(e) {}

  Logger.log("Correção de datas concluída:");
  Logger.log("- Data Envio corrigidas: " + corrigidasDataEnvio);
  Logger.log("- Data Retorno corrigidas: " + corrigidasDataRetorno);
  Logger.log("- Células não reconhecidas para revisão manual: " + naoReconhecidas.length);
  if (naoReconhecidas.length > 0) {
    Logger.log(JSON.stringify(naoReconhecidas));
  }

  return {
    corrigidasDataEnvio: corrigidasDataEnvio,
    corrigidasDataRetorno: corrigidasDataRetorno,
    totalNaoReconhecidas: naoReconhecidas.length,
    naoReconhecidas: naoReconhecidas
  };
}
