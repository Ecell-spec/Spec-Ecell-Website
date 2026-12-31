function formatStagingAttendance_(event) {
  const source = eventSheet_(event);
  const book = source.getParent();
  const name = 'Print ' + event.id;
  const tab = book.getSheetByName(name) || book.insertSheet(name);
  const headers = ['#', 'Participant', 'Email', 'Payment', 'Checked in'];
  const width = headers.length;
  const title = tab.getRange(1, 1, 1, width);
  if (!title.isPartOfMerge()) title.merge();
  title.setValue('SPEC E-CELL | ATTENDANCE').setBackground('#7a212a')
    .setFontColor('#ffffff').setFontSize(19).setFontWeight('bold');
  const subtitle = tab.getRange(2, 1, 1, width);
  if (!subtitle.isPartOfMerge()) subtitle.merge();
  subtitle.setValue(event.title + '  |  Staging').setFontColor('#7a212a').setFontWeight('bold');
  tab.getRange(4, 1, 1, width).setValues([headers]).setBackground('#7a212a')
    .setFontColor('#ffffff').setFontWeight('bold');
  const quoted = "'" + source.getName().replace(/'/g, "''") + "'!";
  const nameRange = quoted + 'C2:C';
  const timeRange = quoted + 'G2:G';
  tab.getRange('A5').setFormula('=IFERROR(FILTER({ROW(' + nameRange + ')-1,' + nameRange + ',' +
    quoted + 'B2:B,' + quoted + 'E2:E,IF(' + timeRange + '="","Not checked in",IF(ISNUMBER(' +
    timeRange + '),TEXT(' + timeRange + ',"yyyy-mm-dd hh:mm:ss")&" (sheet time)",' + timeRange + '))},' + nameRange + '<>""))');
  [42, 170, 225, 145, 194].forEach((px, i) => tab.setColumnWidth(i + 1, px));
  tab.setRowHeight(1, 40);
  tab.setRowHeight(2, 26);
  tab.setRowHeight(4, 28);
  tab.setRowHeights(5, 12, 28);
  tab.getRange('A5:E16').setWrap(true).setVerticalAlignment('middle');
  const rule = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($B5<>"",ISEVEN(ROW()))')
    .setBackground('#f8f0ec').setRanges([tab.getRange('A5:E16')]).build();
  tab.setConditionalFormatRules([rule]);
  tab.setFrozenRows(4);
  tab.setHiddenGridlines(true);
  SpreadsheetApp.flush();
  return {printTab: name, gid: tab.getSheetId()};
}
