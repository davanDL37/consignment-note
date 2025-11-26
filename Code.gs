function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // 1. Save to Sheet
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Generate GR No if not provided
    let grNo = data.grNo;
    if (!grNo) {
      const lastRow = sheet.getLastRow();
      // If header is row 1, and we have data, lastRow is > 1.
      // Let's make a simple increment based on row count, assuming row 1 is header.
      // If sheet is empty (lastRow=0), start at 1.
      const count = lastRow === 0 ? 1 : lastRow; 
      grNo = "DL" + (1000 + count); 
    }
    
    // Prepare Items Summary for easy reading
    const itemsSummary = data.items.map(i => 
      `${i.packages} pkg: ${i.description} (${i.actualWeight}kg)`
    ).join('; ');

    // Prepare Row Data (Detailed Columns)
    const rowData = [
      new Date(),           // Timestamp
      grNo,                 // GR No
      data.date,            // Date
      data.ewayBillNo,      // E-Way Bill
      data.expiryDate,      // Expiry Date
      data.invoiceNo,       // Invoice No
      data.truckNo,         // Truck No
      data.fromCity,        // From
      data.toCity,          // To
      
      // Consignor Details
      data.consignorName,
      data.consignorAddress,
      data.consignorMobile,
      data.consignorGst,
      
      // Consignee Details
      data.consigneeName,
      data.consigneeAddress,
      data.consigneeMobile,
      data.consigneeGst,
      
      // Items
      itemsSummary,         // Quick Summary
      
      // Charges
      data.freight || 0,
      data.hamali || 0,
      data.doorCollection || 0,
      data.doorDelivery || 0,
      data.otherCharges || 0,
      data.subTotal || 0,
      data.gstRate || 0,
      data.gstAmount || 0,
      data.grandTotal || 0,
      
      // Payment Info
      data.paymentType,
      data.liableParty,
      
      // Raw Data (Hidden column for PDF regeneration if needed)
      JSON.stringify(data.items) 
    ];
    
    sheet.appendRow(rowData);
    
    // 2. Generate PDF
    const pdfFile = createPDF(data, grNo);
    
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      grNo: grNo,
      pdfUrl: pdfFile.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function createPDF(data, grNo) {
  const template = HtmlService.createTemplateFromFile('pdf-template');
  template.data = data;
  template.grNo = grNo;
  
  const html = template.evaluate().getContent();
  const blob = Utilities.newBlob(html, 'text/html', 'consignment_note.html');
  const pdf = blob.getAs('application/pdf').setName(`Consignment_${grNo}.pdf`);
  
  const folder = DriveApp.getRootFolder(); // Or specify a folder ID
  return folder.createFile(pdf);
}

function setup() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  // Clear existing headers if you want to reset, or just append if empty.
  // Here we overwrite the first row to ensure it matches the new structure.
  
  const headers = [
    "Timestamp", 
    "GR No", 
    "Date", 
    "E-Way Bill", 
    "Expiry Date",
    "Invoice No",
    "Truck No",
    "From", 
    "To", 
    
    "Consignor Name", 
    "Consignor Address", 
    "Consignor Mobile", 
    "Consignor GST", 
    
    "Consignee Name", 
    "Consignee Address", 
    "Consignee Mobile", 
    "Consignee GST", 
    
    "Items Summary", 
    
    "Freight", 
    "Hamali", 
    "Door Col.", 
    "Door Del.", 
    "Other Chg.", 
    "SubTotal", 
    "GST %", 
    "GST Amt", 
    "Grand Total", 
    
    "Payment Type", 
    "Liable Party", 
    
    "Items JSON (System)"
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#eee");
  sheet.setFrozenRows(1);
}
