function sendToDiscord(e) {
  const CONFIG = {
    webhookUrl: "url",
    role1: "roleid", // RP-Куратор
    msgContent: "📡 **В АРХИВ ПОСТУПИЛ НОВЫЙ ОТЧЕТ**",
    embedTitle: "МОДЖАХЕДЫ // РАЗВЕДЫВАТЕЛЬНЫЙ ОТЧЕТ",
    embedDesc: "Поступили новые данные от источника. Детализация ниже:",
    noDataText: "ДАННЫЕ ОТСУТСТВУЮТ",
    footerPrefix: "Дата, время поступления: ",
    color: 0xeba434,
    maxRetries: 5
  };

  const itemResponses = e.response.getItemResponses();
  const fields = [];

  itemResponses.forEach(function (itemResponse) {
    const question = itemResponse.getItem().getTitle();
    const raw = itemResponse.getResponse();
    let answer = Array.isArray(raw) ? raw.join(", ") : raw;
    answer = String(answer || CONFIG.noDataText).substring(0, 1000);

    fields.push({
      name: ("🗂️ " + question).substring(0, 256),
      value: "```\n" + answer + "\n```",
      inline: false
    });
  });

  const formattedDate = Utilities.formatDate(
    new Date(), Session.getScriptTimeZone(), "dd.MM.yyyy, HH:mm"
  );

  const pings = "<@&" + CONFIG.role1 + ">";

  const payload = {
    content: pings + "\n" + CONFIG.msgContent,
    allowed_mentions: { roles: [CONFIG.role1] },
    embeds: [{
      title: CONFIG.embedTitle,
      description: CONFIG.embedDesc,
      color: CONFIG.color,
      fields: fields.slice(0, 25),
      footer: { text: CONFIG.footerPrefix + formattedDate }
    }]
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  // Отправка с повторами
  let res;
  for (let i = 0; i < CONFIG.maxRetries; i++) {
    res = UrlFetchApp.fetch(CONFIG.webhookUrl, options);
    const code = res.getResponseCode();
    Logger.log("Попытка " + (i + 1) + ": " + code + " " + res.getContentText());

    if (code >= 200 && code < 300) return;   // успех
    if (code !== 429 && code < 500) break;   // другая ошибка, повтор не поможет

    Utilities.sleep(3000 * Math.pow(2, i));  // 3, 6, 12, 24, 48 сек
  }

  throw new Error("Не удалось отправить: " + res.getResponseCode() + " " + res.getContentText());
}