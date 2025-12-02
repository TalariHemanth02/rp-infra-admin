import { connectDB } from "@/lib/mongodb";
import Parking from "@/models/Parking";
import ExcelJS from "exceljs";

export async function GET(req) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");

  if (!start)
    return new Response("Start date missing", { status: 400 });

  const startDate = new Date(start);
  const endDate = new Date(start);
  endDate.setDate(endDate.getDate() + 7);

  const data = await Parking.find({
    inTime: { $gte: startDate, $lte: endDate }
  }).lean();

  // Create workbook
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Weekly Report");

  // Headers
  sheet.addRow([
    "Vehicle Number",
    "Driver Name",
    "Phone",
    "Advance Amount",
    "In Time",
    "Out Time"
  ]);

  // Rows
  data.forEach(item => {
    sheet.addRow([
      item.vehicleNumber,
      item.driverName,
      item.phone,
      item.advanceAmount || 0,
      item.inTime ? new Date(item.inTime).toLocaleString() : "",
      item.outTime ? new Date(item.outTime).toLocaleString() : ""
    ]);
  });

  // Total Earnings (from Advance)
  const total = data.reduce((sum, v) => sum + (Number(v.advanceAmount) || 0), 0);
  sheet.addRow([]);
  sheet.addRow(["", "", "", "TOTAL EARNINGS", total]);

  // Generate file
  const buffer = await workbook.xlsx.writeBuffer();

  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=weekly-report.xlsx"
    }
  });
}
