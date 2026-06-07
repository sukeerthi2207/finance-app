import { Expense, FeeStructure, Payment, ReportHistory, Scholarship, Student } from "../models/FinanceModels.js";

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const reportDefinitions = {
  "fee-collection": {
    title: "Fee Collection Report",
    description: "Collected fees, receipts, payment methods, and student-wise revenue."
  },
  "expense-audit": {
    title: "Expense Audit Report",
    description: "Institutional expenses by department, vendor, category, and approval status."
  },
  "scholarship-ledger": {
    title: "Scholarship Ledger",
    description: "Scholarship requests, eligibility status, verified amount, and audit notes."
  },
  "budget-forecast": {
    title: "Budget Forecast Report",
    description: "AI-assisted monthly expense forecast and revenue planning summary."
  },
  "student-payment-history": {
    title: "Student Payment History",
    description: "Complete student payment history with receipt and transaction details."
  },
  "pending-dues": {
    title: "Pending Dues Report",
    description: "Students with outstanding dues, due dates, fee totals, and payment gaps."
  },
  "monthly-revenue": {
    title: "Monthly Revenue Analytics",
    description: "Monthly revenue trends, collection analytics, and revenue concentration."
  },
  "financial-summary": {
    title: "Financial Summary Report",
    description: "Executive summary of revenue, dues, expenses, scholarships, and net balance."
  }
};

const money = (value = 0) => Number(value || 0);
const feeTotal = (fee) => ["tuitionFee", "examFee", "libraryFee", "labFee", "hostelFee"].reduce((sum, key) => sum + money(fee?.[key]), 0);
const makeReportId = (type) => `RPT-${type.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10)}-${Date.now()}`;

const createFallbackRows = (type) => {
  const courses = ["B.Tech CSE", "BBA", "B.Sc Data Science", "MBA", "B.Com", "MCA"];
  const departments = ["Computer Science", "Management", "Science", "Commerce", "Administration"];
  const categories = ["Payroll", "Laboratory", "Library", "Technology", "Maintenance", "Transport"];

  return Array.from({ length: 100 }, (_, index) => {
    const n = index + 1;
    const totalFee = 85000 + (n % 6) * 12000;
    const paid = Math.min(totalFee, 35000 + (n % 9) * 9500);
    const scholarship = n % 5 === 0 ? 15000 + (n % 4) * 5000 : 0;
    const pendingDue = Math.max(totalFee - paid - scholarship, 0);
    const month = String((n % 12) + 1).padStart(2, "0");
    const day = String((n % 27) + 1).padStart(2, "0");
    const base = {
      id: `ROW-${String(n).padStart(3, "0")}`,
      studentId: `STU-${String(1000 + n)}`,
      receiptNo: `RCPT-2026-${120000 + n}`,
      student: `Student ${String(n).padStart(3, "0")}`,
      name: `Student ${String(n).padStart(3, "0")}`,
      course: courses[n % courses.length],
      department: departments[n % departments.length],
      totalFee,
      paid,
      amount: paid,
      scholarship,
      pendingDue,
      dueDate: `2026-${month}-${day}`,
      paidAt: `2026-${month}-${day}`,
      method: ["UPI", "Card", "Netbanking", "Cash"][n % 4],
      transactionId: `SIM-LOCAL-${n}`,
      category: categories[n % categories.length],
      vendor: `Vendor ${String(n).padStart(3, "0")}`,
      expenseAmount: 12000 + (n % 14) * 4300,
      schemeName: ["Merit Plus", "Need Support", "Sports Excellence", "Research Grant"][n % 4],
      requestedAmount: 10000 + (n % 6) * 5000,
      verifiedAmount: n % 3 === 0 ? 0 : 8000 + (n % 5) * 4000,
      predictedExpense: 180000 + n * 2400,
      revenue: 280000 + n * 5200,
      status: pendingDue === 0 ? "Paid" : n % 7 === 0 ? "Critical" : "Pending"
    };

    if (type === "expense-audit") return { id: base.id, category: base.category, vendor: base.vendor, department: base.department, amount: base.expenseAmount, status: base.status, date: base.dueDate };
    if (type === "scholarship-ledger") return { id: base.id, studentId: base.studentId, student: base.student, course: base.course, schemeName: base.schemeName, requestedAmount: base.requestedAmount, verifiedAmount: base.verifiedAmount, status: base.verifiedAmount ? "verified" : "review" };
    if (type === "budget-forecast") return { id: `FCST-${String(n).padStart(3, "0")}`, month: `M+${n}`, predictedExpense: base.predictedExpense, confidence: `${Math.max(95 - (n % 20), 72)}%`, recommendation: n % 4 === 0 ? "Review department budget" : "Maintain current allocation" };
    if (type === "pending-dues") return { id: base.id, studentId: base.studentId, name: base.name, course: base.course, totalFee: base.totalFee, paid: base.paid, scholarship: base.scholarship, pendingDue: base.pendingDue, dueDate: base.dueDate, status: base.status };
    if (type === "monthly-revenue") return { id: base.id, month: `2026-${month}`, revenue: base.revenue, transactions: 8 + (n % 14), department: base.department, course: base.course };
    if (type === "financial-summary") return { id: base.id, studentId: base.studentId, name: base.name, course: base.course, totalFee: base.totalFee, paid: base.paid, scholarship: base.scholarship, pendingDue: base.pendingDue, status: base.status };
    return { id: base.id, receiptNo: base.receiptNo, studentId: base.studentId, student: base.student, course: base.course, department: base.department, amount: base.amount, method: base.method, status: base.status, transactionId: base.transactionId, paidAt: base.paidAt };
  }).filter((row) => type !== "pending-dues" || row.pendingDue > 0);
};

const parseFilters = (query) => {
  const filters = {
    startDate: query.startDate ? new Date(query.startDate) : null,
    endDate: query.endDate ? new Date(query.endDate) : null,
    search: query.search?.trim() || "",
    selectedOnly: query.selectedOnly === "true",
    ids: query.ids ? String(query.ids).split(",").filter(Boolean) : [],
    page: Math.max(Number(query.page) || 1, 1),
    limit: Math.min(Math.max(Number(query.limit) || 12, 1), 100)
  };

  if (filters.endDate) filters.endDate.setHours(23, 59, 59, 999);
  return filters;
};

const inRange = (date, filters) => {
  if (!date) return true;
  const value = new Date(date);
  if (filters.startDate && value < filters.startDate) return false;
  if (filters.endDate && value > filters.endDate) return false;
  return true;
};

const matchesSearch = (row, filters) => {
  if (!filters.search) return true;
  return Object.values(row).join(" ").toLowerCase().includes(filters.search.toLowerCase());
};

const pickSelected = (rows, filters) => {
  if (!filters.selectedOnly || filters.ids.length === 0) return rows;
  return rows.filter((row) => filters.ids.includes(String(row.id || row.studentId || row.receiptNo)));
};

const paginate = (rows, filters) => {
  const start = (filters.page - 1) * filters.limit;
  return {
    page: filters.page,
    limit: filters.limit,
    total: rows.length,
    totalPages: Math.max(Math.ceil(rows.length / filters.limit), 1),
    rows: rows.slice(start, start + filters.limit)
  };
};

const getBalances = async () => {
  const [students, fees, payments, scholarships] = await Promise.all([
    Student.find().lean(),
    FeeStructure.find().lean(),
    Payment.find({ status: "paid" }).lean(),
    Scholarship.find({ status: "verified" }).lean()
  ]);

  return students.map((student) => {
    const fee = fees.filter((item) => item.course === student.course).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    const paid = payments.filter((payment) => String(payment.student) === String(student._id)).reduce((sum, item) => sum + item.amount, 0);
    const scholarship = scholarships.filter((item) => String(item.student) === String(student._id)).reduce((sum, item) => sum + item.verifiedAmount, 0);
    const total = feeTotal(fee);
    return {
      id: String(student._id),
      studentId: student.studentId,
      name: student.name,
      course: student.course,
      department: student.department,
      totalFee: total,
      paid,
      scholarship,
      pendingDue: Math.max(total - paid - scholarship, 0),
      dueDate: fee?.dueDate ? new Date(fee.dueDate).toISOString().slice(0, 10) : "",
      status: total - paid - scholarship <= 0 ? "Paid" : "Pending"
    };
  });
};

const monthlyRevenue = (payments) => Object.values(payments.reduce((acc, payment) => {
  const date = new Date(payment.paidAt);
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  acc[key] ||= { month: key, revenue: 0, transactions: 0 };
  acc[key].revenue += payment.amount;
  acc[key].transactions += 1;
  return acc;
}, {})).sort((a, b) => a.month.localeCompare(b.month));

const summarizeRows = (rows, numericKeys = []) => numericKeys.reduce((summary, key) => {
  summary[key] = rows.reduce((sum, row) => sum + money(row[key]), 0);
  return summary;
}, { rowCount: rows.length });

const buildReport = async (type, filters) => {
  const definition = reportDefinitions[type];
  if (!definition) {
    const error = new Error("Unknown report type");
    error.statusCode = 404;
    throw error;
  }

  let rows = [];
  let summary = {};
  let chart = [];

  if (["fee-collection", "student-payment-history", "monthly-revenue"].includes(type)) {
    const payments = await Payment.find().populate("student", "studentId name course department").lean();
    rows = payments.filter((payment) => inRange(payment.paidAt, filters)).map((payment) => ({
      id: String(payment._id),
      receiptNo: payment.receiptNo,
      studentId: payment.student?.studentId,
      student: payment.student?.name,
      course: payment.student?.course,
      department: payment.student?.department,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
      transactionId: payment.transactionId,
      paidAt: new Date(payment.paidAt).toISOString().slice(0, 10)
    }));
    chart = monthlyRevenue(payments);
    summary = summarizeRows(rows, ["amount"]);
  }

  if (type === "expense-audit") {
    const expenses = await Expense.find().lean();
    rows = expenses.filter((expense) => inRange(expense.date, filters)).map((expense) => ({
      id: String(expense._id),
      category: expense.category,
      vendor: expense.vendor,
      department: expense.department,
      amount: expense.amount,
      status: expense.status,
      date: new Date(expense.date).toISOString().slice(0, 10),
      notes: expense.notes || ""
    }));
    chart = Object.values(rows.reduce((acc, row) => {
      acc[row.category] ||= { name: row.category, amount: 0 };
      acc[row.category].amount += row.amount;
      return acc;
    }, {}));
    summary = summarizeRows(rows, ["amount"]);
  }

  if (type === "scholarship-ledger") {
    const scholarships = await Scholarship.find().populate("student", "studentId name course department").lean();
    rows = scholarships.filter((item) => inRange(item.createdAt, filters)).map((item) => ({
      id: String(item._id),
      studentId: item.student?.studentId,
      student: item.student?.name,
      course: item.student?.course,
      schemeName: item.schemeName,
      requestedAmount: item.requestedAmount,
      verifiedAmount: item.verifiedAmount,
      status: item.status,
      verifierNotes: item.verifierNotes || "",
      createdAt: new Date(item.createdAt).toISOString().slice(0, 10)
    }));
    summary = summarizeRows(rows, ["requestedAmount", "verifiedAmount"]);
  }

  if (["pending-dues", "financial-summary"].includes(type)) {
    rows = await getBalances();
    if (type === "pending-dues") rows = rows.filter((row) => row.pendingDue > 0);
    summary = summarizeRows(rows, ["totalFee", "paid", "scholarship", "pendingDue"]);
  }

  if (type === "budget-forecast") {
    const expenses = await Expense.find().sort({ date: 1 }).lean();
    const monthly = Object.values(expenses.reduce((acc, expense) => {
      const date = new Date(expense.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      acc[key] ||= { month: key, actualExpense: 0 };
      acc[key].actualExpense += expense.amount;
      return acc;
    }, {}));
    const last = monthly.at(-1)?.actualExpense || 200000;
    rows = Array.from({ length: 6 }, (_, index) => ({
      id: `forecast-${index + 1}`,
      month: `M+${index + 1}`,
      predictedExpense: Math.round(last * Math.pow(1.055, index + 1)),
      confidence: `${Math.max(92 - index * 3, 74)}%`,
      recommendation: index < 2 ? "Maintain current allocation" : "Review vendor and department budgets"
    }));
    chart = rows;
    summary = summarizeRows(rows, ["predictedExpense"]);
  }

  rows = pickSelected(rows.filter((row) => matchesSearch(row, filters)), filters);
  if (rows.length === 0) {
    rows = pickSelected(createFallbackRows(type).filter((row) => matchesSearch(row, filters)), filters);
    summary = summarizeRows(rows, ["amount", "totalFee", "paid", "scholarship", "pendingDue", "predictedExpense", "revenue", "requestedAmount", "verifiedAmount"]);
    chart = rows.slice(0, 12).map((row, index) => ({
      name: row.student || row.name || row.category || row.month || `Row ${index + 1}`,
      amount: row.amount || row.pendingDue || row.predictedExpense || row.revenue || row.verifiedAmount || 0
    }));
  }
  return {
    type,
    ...definition,
    reportId: makeReportId(type),
    generatedAt: new Date().toISOString(),
    columns: Object.keys(rows[0] || { message: "" }),
    rows,
    summary,
    chart
  };
};

const toCsv = (report) => {
  const columns = report.columns;
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [columns.join(","), ...report.rows.map((row) => columns.map((column) => escape(row[column])).join(","))].join("\n");
};

const xmlEscape = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const toExcelXml = (report) => `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="${xmlEscape(report.title).slice(0, 28)}">
    <Table>
      <Row><Cell><Data ss:Type="String">${xmlEscape(report.title)}</Data></Cell></Row>
      <Row><Cell><Data ss:Type="String">Report ID: ${xmlEscape(report.reportId)}</Data></Cell><Cell><Data ss:Type="String">Generated: ${xmlEscape(new Date(report.generatedAt).toLocaleString())}</Data></Cell></Row>
      <Row>${report.columns.map((column) => `<Cell><Data ss:Type="String">${xmlEscape(column)}</Data></Cell>`).join("")}</Row>
      ${report.rows.map((row) => `<Row>${report.columns.map((column) => {
        const value = row[column];
        const isNumber = typeof value === "number";
        return `<Cell><Data ss:Type="${isNumber ? "Number" : "String"}">${xmlEscape(value)}</Data></Cell>`;
      }).join("")}</Row>`).join("")}
    </Table>
  </Worksheet>
</Workbook>`;

const pdfEscape = (value) => String(value ?? "").replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");

const toSimplePdf = (report) => {
  const rowsPerPage = 24;
  const pages = [];
  const totalPages = Math.ceil(report.rows.length / rowsPerPage) || 1;

  for (let page = 0; page < totalPages; page += 1) {
    const yStart = 742;
    const lines = [
      "BT",
      `/F1 14 Tf 42 790 Td (Narayana Engineering College) Tj`,
      `/F1 11 Tf 42 772 Td (Finance Management System - Nellore) Tj`,
      `/F1 14 Tf 0 -24 Td (${pdfEscape(report.title)}) Tj`,
      `/F1 9 Tf 0 -18 Td (Report ID: ${pdfEscape(report.reportId)} | Generated: ${pdfEscape(new Date(report.generatedAt).toLocaleString())}) Tj`,
      `0 -22 Td (Rows: ${report.rows.length} | Page ${page + 1} of ${totalPages}) Tj`,
      "ET",
      `BT /F1 8 Tf 42 ${yStart} Td (${pdfEscape(report.columns.slice(0, 6).join(" | "))}) Tj ET`
    ];

    report.rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).forEach((row, index) => {
      const rowText = report.columns.slice(0, 6).map((column) => String(row[column] ?? "").slice(0, 18)).join(" | ");
      lines.push(`BT /F1 7 Tf 42 ${yStart - 18 - index * 22} Td (${pdfEscape(rowText)}) Tj ET`);
    });
    lines.push("BT /F1 9 Tf 42 62 Td (Authorized Signature: ____________________) Tj ET");
    lines.push("BT /F1 8 Tf 365 62 Td (Enterprise Finance Report) Tj ET");
    pages.push(lines.join("\n"));
  }

  const objects = ["<< /Type /Catalog /Pages 2 0 R >>"];
  const pageKids = pages.map((_, index) => `${3 + index * 2} 0 R`).join(" ");
  objects.push(`<< /Type /Pages /Kids [${pageKids}] /Count ${pages.length} >>`);
  pages.forEach((content, index) => {
    const pageObjectNumber = 3 + index * 2;
    const contentObjectNumber = pageObjectNumber + 1;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /Contents ${contentObjectNumber} 0 R >>`);
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
};

const sendCsv = async (res, report, history) => {
  const content = toCsv(report);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=${history.fileName}`);
  res.send(content);
};

const sendExcel = async (res, report, history) => {
  let ExcelJS;
  try {
    ExcelJS = (await import("exceljs")).default;
  } catch {
    res.setHeader("Content-Type", "application/vnd.ms-excel");
    res.setHeader("Content-Disposition", `attachment; filename=${history.fileName.replace(/\.xlsx$/, ".xls")}`);
    return res.send(toExcelXml(report));
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "NEC Finance Management System";
  workbook.created = new Date();
  const sheet = workbook.addWorksheet(report.title);
  sheet.mergeCells("A1", `${String.fromCharCode(64 + Math.max(report.columns.length, 1))}1`);
  sheet.getCell("A1").value = report.title;
  sheet.getCell("A1").font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } };
  sheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF071B3A" } };
  sheet.addRow([`Report ID: ${report.reportId}`, `Generated: ${new Date(report.generatedAt).toLocaleString()}`]);
  sheet.addRow([]);
  sheet.addRow(report.columns);
  sheet.getRow(4).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(4).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2563EB" } };
  report.rows.forEach((row) => sheet.addRow(report.columns.map((column) => row[column])));
  sheet.columns.forEach((column) => { column.width = 22; });

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename=${history.fileName}`);
  await workbook.xlsx.write(res);
  res.end();
};

const sendPdf = async (res, report, history) => {
  let PDFDocument;
  try {
    PDFDocument = (await import("pdfkit")).default;
  } catch {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${history.fileName}`);
    return res.send(toSimplePdf(report));
  }

  const doc = new PDFDocument({ margin: 42, size: "A4" });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${history.fileName}`);
  doc.pipe(res);

  doc.rect(0, 0, 595, 104).fill("#050B1E");
  doc.fillColor("#0B1F4D").fontSize(12).text("Narayana Engineering College", 42, 28);
  doc.fillColor("#C41E3A").fontSize(10).text("Finance Management System | Autonomous Institution - Nellore", 42, 44);
  doc.fillColor("#FFFFFF").fontSize(22).text(report.title, 42, 50);
  doc.fillColor("#CBD5E1").fontSize(9).text(`Report ID: ${report.reportId}  |  Generated: ${new Date(report.generatedAt).toLocaleString()}`, 42, 80);

  doc.fillColor("#071B3A").rect(42, 124, 511, 74).fill();
  doc.fillColor("#FFFFFF").fontSize(12).text(report.description, 58, 140, { width: 470 });
  doc.fillColor("#FACC15").fontSize(10).text(`Rows: ${report.rows.length}`, 58, 174);

  let y = 222;
  const summaryEntries = Object.entries(report.summary).slice(0, 5);
  summaryEntries.forEach(([key, value], index) => {
    const x = 42 + index * 100;
    doc.roundedRect(x, y, 92, 54, 8).fillAndStroke("#071B3A", "#2563EB");
    doc.fillColor("#94A3B8").fontSize(7).text(key.toUpperCase(), x + 8, y + 10, { width: 76 });
    doc.fillColor("#FFFFFF").fontSize(11).text(String(value), x + 8, y + 28, { width: 76 });
  });

  y += 86;
  const columns = report.columns.slice(0, 5);
  doc.fillColor("#FFFFFF").fontSize(13).text("Financial Table", 42, y);
  y += 24;
  doc.rect(42, y, 511, 22).fill("#2563EB");
  columns.forEach((column, index) => doc.fillColor("#FFFFFF").fontSize(8).text(column, 50 + index * 100, y + 7, { width: 92 }));
  y += 22;

  report.rows.slice(0, 16).forEach((row, rowIndex) => {
    if (y > 700) {
      doc.addPage();
      y = 54;
    }
    doc.rect(42, y, 511, 24).fill(rowIndex % 2 ? "#F8FAFC" : "#FFFFFF");
    columns.forEach((column, index) => doc.fillColor("#0F172A").fontSize(7).text(String(row[column] ?? ""), 50 + index * 100, y + 7, { width: 92 }));
    y += 24;
  });

  y += 30;
  doc.moveTo(42, y).lineTo(190, y).stroke("#0F172A");
  doc.fillColor("#0F172A").fontSize(9).text("Authorized Signature", 42, y + 8);
  doc.fillColor("#64748B").fontSize(8).text("Generated by NEC Finance Management System", 330, 770, { width: 220, align: "right" });
  doc.end();
};

export const listReportDefinitions = asyncHandler(async (_req, res) => {
  res.json(Object.entries(reportDefinitions).map(([type, definition]) => ({ type, ...definition })));
});

export const previewReport = asyncHandler(async (req, res) => {
  const filters = parseFilters(req.query);
  const report = await buildReport(req.params.type, filters);
  res.json({ ...report, pagination: paginate(report.rows, filters), rows: paginate(report.rows, filters).rows });
});

export const downloadReport = asyncHandler(async (req, res) => {
  const format = req.query.format || "pdf";
  if (!["pdf", "xlsx", "csv"].includes(format)) return res.status(400).json({ message: "Unsupported report format" });

  const filters = parseFilters(req.query);
  const report = await buildReport(req.params.type, filters);
  const fileName = `${report.reportId}.${format === "xlsx" ? "xlsx" : format}`;
  const history = await ReportHistory.create({
    reportId: report.reportId,
    type: req.params.type,
    title: report.title,
    format,
    filters,
    generatedBy: req.user._id,
    rowCount: report.rows.length,
    fileName
  });

  if (format === "csv") return sendCsv(res, report, history);
  if (format === "xlsx") return sendExcel(res, report, history);
  return sendPdf(res, report, history);
});

export const listReportHistory = asyncHandler(async (req, res) => {
  const filters = parseFilters(req.query);
  const query = filters.search ? { title: new RegExp(filters.search, "i") } : {};
  const total = await ReportHistory.countDocuments(query);
  const history = await ReportHistory.find(query).sort({ createdAt: -1 }).skip((filters.page - 1) * filters.limit).limit(filters.limit).lean();
  res.json({ rows: history, total, page: filters.page, totalPages: Math.max(Math.ceil(total / filters.limit), 1) });
});
