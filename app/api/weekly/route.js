import { connectDB } from "@/lib/mongodb";
import Parking from "@/models/Parking";
import { NextResponse } from "next/server";

export async function GET(req) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start"); // yyyy-mm-dd format

  if (!start)
    return NextResponse.json({ error: "Start date missing" }, { status: 400 });

  const startDate = new Date(start);
  const endDate = new Date(start);
  endDate.setDate(endDate.getDate() + 7); // 7-day report

  const data = await Parking.find({
    inTime: { $gte: startDate, $lte: endDate }
  }).lean();

  return NextResponse.json({ success: true, data });
}
