import type { ExportBookingRow } from "./export-actions";

export interface ExportLabels {
  number: string;
  name: string;
  phone: string;
  day: string;
  time: string;
  lessonType: string;
  status: string;
  title: string;
  dayNames: string[];
  statusMap: Record<string, string>;
}

function rowsToAoA(items: ExportBookingRow[], labels: ExportLabels) {
  const header = [labels.number, labels.name, labels.phone, labels.day, labels.time, labels.lessonType, labels.status];
  const body = items.map((r) => [
    r.booking_number,
    r.full_name,
    r.phone,
    r.day_of_week >= 0 ? labels.dayNames[r.day_of_week] : "",
    r.start_time.slice(0, 5),
    r.lesson_type,
    labels.statusMap[r.status] ?? r.status,
  ]);
  return [header, ...body];
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function exportToExcel(items: ExportBookingRow[], labels: ExportLabels) {
  const XLSX = await import("xlsx");
  const aoa = rowsToAoA(items, labels);
  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, labels.title.slice(0, 30));
  const arrayBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  downloadBlob(new Blob([arrayBuffer], { type: "application/octet-stream" }), `${labels.title}.xlsx`);
}

export async function exportToCsv(items: ExportBookingRow[], labels: ExportLabels) {
  const XLSX = await import("xlsx");
  const aoa = rowsToAoA(items, labels);
  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), `${labels.title}.csv`);
}

export async function exportToPdf(items: ExportBookingRow[], labels: ExportLabels) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text(labels.title, 14, 15);

  const aoa = rowsToAoA(items, labels);
  autoTable(doc, {
    head: [aoa[0]],
    body: aoa.slice(1).map((row) => row.map((cell) => String(cell))),
    startY: 20,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [14, 92, 86] },
  });

  doc.save(`${labels.title}.pdf`);
}
